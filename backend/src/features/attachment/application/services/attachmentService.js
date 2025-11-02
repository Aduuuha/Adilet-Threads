const { Attachment } = require('../../domain/entities/Attachment');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const { inject } = require('@container/inject');

class AttachmentService {
  constructor() {
    this.attachmentRepository = inject('AttachmentRepository');
    this.postRepository = inject('PostRepository');
    this.userRepository = inject('UserRepository');
    this.uploadPath = path.join(process.cwd(), 'uploads');
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.allowedTypes = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      video: ['video/mp4', 'video/webm', 'video/ogg'],
      audio: ['audio/mp3', 'audio/wav', 'audio/ogg'],
      document: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    };
  }

  async uploadAttachment(postId, userId, file) {
    // Проверяем существование поста
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Проверяем права пользователя
    const user = await this.userRepository.findById(userId);
    if (!user || !user.canAccess()) {
      throw new Error('User cannot perform this action');
    }

    if (post.userId !== userId) {
      throw new Error('You can only add attachments to your own posts');
    }

    // Валидируем файл
    this.validateFile(file);

    // Определяем тип файла
    const fileType = this.getFileType(file.mimetype);

    // Генерируем уникальное имя файла
    const filename = this.generateFilename(file.originalname);
    const filePath = path.join(this.uploadPath, filename);

    try {
      // Создаем директорию если не существует
      await fs.mkdir(this.uploadPath, { recursive: true });

      // Сохраняем файл
      await fs.writeFile(filePath, file.buffer);

      // Создаем запись в базе данных
      const now = new Date();
      const attachment = new Attachment({
        postId,
        type: fileType,
        filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/uploads/${filename}`,
        thumbnailUrl: null, // TODO: Генерация превью для изображений и видео
        metadata: this.extractMetadata(file),
        createdAt: now
      });

      const createdAttachment = await this.attachmentRepository.create(attachment);

      // Генерируем превью если нужно
      if (attachment.needsThumbnail()) {
        try {
          const thumbnailUrl = await this.generateThumbnail(attachment);
          if (thumbnailUrl) {
            await this.attachmentRepository.update(createdAttachment.id, { thumbnailUrl });
            createdAttachment.thumbnailUrl = thumbnailUrl;
          }
        } catch (error) {
          console.error('Failed to generate thumbnail:', error);
          // Не прерываем процесс, если не удалось создать превью
        }
      }

      return createdAttachment;
    } catch (error) {
      // Удаляем файл если произошла ошибка при сохранении в БД
      try {
        await fs.unlink(filePath);
      } catch (unlinkError) {
        console.error('Failed to cleanup file:', unlinkError);
      }
      throw error;
    }
  }

  async getAttachment(attachmentId) {
    const attachment = await this.attachmentRepository.findById(attachmentId);
    if (!attachment) {
      throw new Error('Attachment not found');
    }
    return attachment;
  }

  async deleteAttachment(attachmentId, userId, userRole) {
    const attachment = await this.attachmentRepository.findById(attachmentId);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    // Проверяем права на удаление
    const post = await this.postRepository.findById(attachment.postId);
    if (!post) {
      throw new Error('Associated post not found');
    }

    if (!post.canDelete(userId, userRole)) {
      throw new Error('You can only delete attachments from your own posts');
    }

    // Удаляем файл с диска
    const filePath = path.join(this.uploadPath, attachment.filename);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Failed to delete file:', error);
      // Продолжаем удаление из БД даже если файл не удалился
    }

    // Удаляем превью если есть
    if (attachment.thumbnailUrl) {
      const thumbnailPath = path.join(this.uploadPath, path.basename(attachment.thumbnailUrl));
      try {
        await fs.unlink(thumbnailPath);
      } catch (error) {
        console.error('Failed to delete thumbnail:', error);
      }
    }

    return await this.attachmentRepository.delete(attachmentId);
  }

  async getPostAttachments(postId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    return await this.attachmentRepository.findByPostId(postId);
  }

  async getAttachmentsByType(type, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    if (!Object.keys(this.allowedTypes).includes(type)) {
      throw new Error('Invalid attachment type');
    }

    const attachments = await this.attachmentRepository.findByType(type, {
      limit,
      offset,
      orderBy: 'createdAt',
      order: 'DESC'
    });

    const total = await this.attachmentRepository.count({ type });

    return {
      attachments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getStorageStats() {
    const totalFiles = await this.attachmentRepository.count();
    const totalSize = await this.attachmentRepository.getTotalSize();

    const statsByType = {};
    for (const type of Object.keys(this.allowedTypes)) {
      const count = await this.attachmentRepository.count({ type });
      const size = await this.attachmentRepository.getTotalSize({ type });
      statsByType[type] = { count, size };
    }

    return {
      totalFiles,
      totalSize,
      byType: statsByType,
      maxFileSize: this.maxFileSize
    };
  }

  validateFile(file) {
    if (!file) {
      throw new Error('No file provided');
    }

    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`);
    }

    const fileType = this.getFileType(file.mimetype);
    if (!fileType) {
      throw new Error(`File type ${file.mimetype} is not allowed`);
    }

    return true;
  }

  getFileType(mimetype) {
    for (const [type, mimetypes] of Object.entries(this.allowedTypes)) {
      if (mimetypes.includes(mimetype)) {
        return type;
      }
    }
    return null;
  }

  generateFilename(originalName) {
    const ext = path.extname(originalName);
    const hash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `${timestamp}_${hash}${ext}`;
  }

  extractMetadata(file) {
    const metadata = {
      originalSize: file.size,
      uploadedAt: new Date().toISOString()
    };

    // Можно добавить извлечение EXIF данных для изображений
    // или других метаданных в зависимости от типа файла

    return metadata;
  }

  async generateThumbnail(attachment) {
    // TODO: Реализовать генерацию превью
    // Для изображений можно использовать sharp
    // Для видео - ffmpeg
    
    // Пока возвращаем null, но структура готова для будущей реализации
    return null;
  }

  // Утилитарные методы для работы с файлами

  async getFileStream(attachmentId) {
    const attachment = await this.getAttachment(attachmentId);
    const filePath = path.join(this.uploadPath, attachment.filename);
    
    try {
      await fs.access(filePath);
      return {
        path: filePath,
        attachment
      };
    } catch (error) {
      throw new Error('File not found on disk');
    }
  }

  getPublicUrl(attachment) {
    return attachment.url;
  }

  getThumbnailUrl(attachment) {
    return attachment.thumbnailUrl || attachment.url;
  }
}

module.exports = { AttachmentService };
