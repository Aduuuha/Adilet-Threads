const express = require('express');
const { inject } = require('@container/inject');


class AttachmentController {
  attachmentService = inject('AttachmentService');
  combinedAuthMiddleware = inject('CombinedAuthMiddleware');
  adminMiddleware = inject('AdminMiddleware');
  uploadMiddleware = inject('UploadMiddleware');
  
  constructor() {
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/attachments/upload/{postId}:
     *   post:
     *     tags: [Attachments]
     *     summary: Upload attachment to post
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: postId
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     requestBody:
     *       required: true
     *       content:
     *         multipart/form-data:
     *           schema:
     *             type: object
     *             properties:
     *               file:
     *                 type: string
     *                 format: binary
     *                 description: File to upload (max 10MB)
     *     responses:
     *       201:
     *         description: File uploaded successfully
     *       400:
     *         description: Invalid file or post
     *       403:
     *         description: Not authorized to add attachments to this post
     */
    this.router.post(
      '/upload/:postId',
      [this.combinedAuthMiddleware.middleware, this.uploadMiddleware.middlewareSingle()],
      this.uploadAttachment.bind(this)
    );

    /**
     * @swagger
     * /api/v1/attachments/{id}:
     *   get:
     *     tags: [Attachments]
     *     summary: Get attachment details
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Attachment details
     *       404:
     *         description: Attachment not found
     */
    this.router.get('/:id', this.combinedAuthMiddleware.middleware, this.getAttachment.bind(this));

    /**
     * @swagger
     * /api/v1/attachments/{id}/download:
     *   get:
     *     tags: [Attachments]
     *     summary: Download attachment file
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: File download
     *         content:
     *           application/octet-stream:
     *             schema:
     *               type: string
     *               format: binary
     *       404:
     *         description: Attachment not found
     */
    this.router.get('/:id/download', this.combinedAuthMiddleware.middleware, this.downloadAttachment.bind(this));

    /**
     * @swagger
     * /api/v1/attachments/{id}:
     *   delete:
     *     tags: [Attachments]
     *     summary: Delete attachment
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Attachment deleted successfully
     *       403:
     *         description: Not authorized to delete this attachment
     *       404:
     *         description: Attachment not found
     */
    this.router.delete('/:id', this.combinedAuthMiddleware.middleware, this.deleteAttachment.bind(this));

    /**
     * @swagger
     * /api/v1/attachments/post/{postId}:
     *   get:
     *     tags: [Attachments]
     *     summary: Get post attachments
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: postId
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post attachments
     *       404:
     *         description: Post not found
     */
    this.router.get('/post/:postId', this.combinedAuthMiddleware.middleware, this.getPostAttachments.bind(this));

    /**
     * @swagger
     * /api/v1/attachments/type/{type}:
     *   get:
     *     tags: [Attachments]
     *     summary: Get attachments by type
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: type
     *         in: path
     *         required: true
     *         schema:
     *           type: string
     *           enum: [image, video, audio, document]
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 20
     *     responses:
     *       200:
     *         description: Attachments by type
     *       400:
     *         description: Invalid type
     */
    this.router.get('/type/:type', this.combinedAuthMiddleware.middleware, this.getAttachmentsByType.bind(this));

    /**
     * @swagger
     * /api/v1/attachments/stats:
     *   get:
     *     tags: [Attachments]
     *     summary: Get storage statistics (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: Storage statistics
     *       403:
     *         description: Forbidden (admin only)
     */
    this.router.get('/stats', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.getStorageStats.bind(this));
  }

  async uploadAttachment(req, res) {
    try {
      const { postId } = req.params;
      const userId = req.user.id;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: 'No file provided' });
      }

      const attachment = await this.attachmentService.uploadAttachment(postId, userId, file);
      
      res.status(201).json({
        message: 'File uploaded successfully',
        attachment: attachment.toPublicJSON()
      });
    } catch (error) {
      console.error('Upload attachment error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only add attachments')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getAttachment(req, res) {
    try {
      const { id } = req.params;

      const attachment = await this.attachmentService.getAttachment(id);
      res.json(attachment.toPublicJSON());
    } catch (error) {
      console.error('Get attachment error:', error);
      if (error.message === 'Attachment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch attachment' });
    }
  }

  async downloadAttachment(req, res) {
    try {
      const { id } = req.params;

      const { path: filePath, attachment } = await this.attachmentService.getFileStream(id);
      
      // Устанавливаем заголовки для скачивания
      res.setHeader('Content-Disposition', `attachment; filename="${attachment.originalName}"`);
      res.setHeader('Content-Type', attachment.mimeType);
      
      // Отправляем файл
      res.sendFile(filePath);
    } catch (error) {
      console.error('Download attachment error:', error);
      if (error.message === 'Attachment not found' || error.message === 'File not found on disk') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to download file' });
    }
  }

  async deleteAttachment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await this.attachmentService.deleteAttachment(id, userId, userRole);
      
      res.json({ message: 'Attachment deleted successfully' });
    } catch (error) {
      console.error('Delete attachment error:', error);
      if (error.message === 'Attachment not found' || error.message === 'Associated post not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only delete attachments')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getPostAttachments(req, res) {
    try {
      const { postId } = req.params;

      const attachments = await this.attachmentService.getPostAttachments(postId);
      
      res.json({
        postId: parseInt(postId),
        attachments: attachments.map(att => att.toPublicJSON())
      });
    } catch (error) {
      console.error('Get post attachments error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post attachments' });
    }
  }

  async getAttachmentsByType(req, res) {
    try {
      const { type } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.attachmentService.getAttachmentsByType(type, options);
      
      // Конвертируем в публичный формат
      result.attachments = result.attachments.map(att => att.toPublicJSON());
      
      res.json(result);
    } catch (error) {
      console.error('Get attachments by type error:', error);
      if (error.message === 'Invalid attachment type') {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch attachments' });
    }
  }

  async getStorageStats(req, res) {
    try {
      const stats = await this.attachmentService.getStorageStats();
      res.json(stats);
    } catch (error) {
      console.error('Get storage stats error:', error);
      res.status(500).json({ error: 'Failed to fetch storage statistics' });
    }
  }

  // Middleware для обработки ошибок multer
  handleMulterError(error, req, res, next) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File size exceeds 10MB limit' });
      }
      if (error.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ error: 'Too many files. Maximum 5 files allowed' });
      }
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ error: 'Unexpected field name. Use "file" field' });
      }
    }
    
    if (error.message && error.message.includes('File type')) {
      return res.status(400).json({ error: error.message });
    }
    
    next(error);
  }

  getRoutes() {
    // Добавляем middleware для обработки ошибок multer
    this.router.use(this.handleMulterError.bind(this));
    return this.router;
  }
}

module.exports = { AttachmentController };
