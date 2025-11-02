class Attachment {
  constructor({
    id,
    postId,
    type, // 'image', 'video', 'audio', 'document'
    filename,
    originalName,
    mimeType,
    size,
    url,
    thumbnailUrl = null,
    metadata = {},
    createdAt
  }) {
    this.id = id;
    this.postId = postId;
    this.type = type;
    this.filename = filename;
    this.originalName = originalName;
    this.mimeType = mimeType;
    this.size = size;
    this.url = url;
    this.thumbnailUrl = thumbnailUrl;
    this.metadata = metadata;
    this.createdAt = createdAt;
    
    // Валидация типа
    const validTypes = ['image', 'video', 'audio', 'document'];
    if (!validTypes.includes(this.type)) {
      throw new Error(`Invalid attachment type: ${this.type}`);
    }
  }

  // Проверяет, является ли вложение изображением
  isImage() {
    return this.type === 'image';
  }

  // Проверяет, является ли вложение видео
  isVideo() {
    return this.type === 'video';
  }

  // Проверяет, является ли вложение аудио
  isAudio() {
    return this.type === 'audio';
  }

  // Проверяет, является ли вложение документом
  isDocument() {
    return this.type === 'document';
  }

  // Получает размер в человекочитаемом формате
  getHumanReadableSize() {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = this.size;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  // Проверяет, нужен ли thumbnail для данного типа
  needsThumbnail() {
    return this.type === 'image' || this.type === 'video';
  }

  // Обновляет метаданные
  updateMetadata(newMetadata) {
    this.metadata = { ...this.metadata, ...newMetadata };
  }

  toJSON() {
    return {
      id: this.id,
      postId: this.postId,
      type: this.type,
      filename: this.filename,
      originalName: this.originalName,
      mimeType: this.mimeType,
      size: this.size,
      url: this.url,
      thumbnailUrl: this.thumbnailUrl,
      metadata: this.metadata,
      createdAt: this.createdAt
    };
  }

  // Публичная версия без внутренних деталей
  toPublicJSON() {
    return {
      id: this.id,
      type: this.type,
      originalName: this.originalName,
      mimeType: this.mimeType,
      size: this.size,
      url: this.url,
      thumbnailUrl: this.thumbnailUrl,
      metadata: this.metadata,
      createdAt: this.createdAt
    };
  }
}

module.exports = { Attachment };
