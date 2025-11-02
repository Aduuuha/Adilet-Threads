const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');
const { UserModule } = require('@features/user');
const { PostModule } = require('@features/post');

// Repositories
const { AttachmentRepository } = require('./infrastructure/repositories/attachmentRepository');

// Services
const { AttachmentService } = require('./application/services/attachmentService');

// Controllers
const { AttachmentController } = require('./interfaces/api/attachmentController');

/**
 * Attachment Module
 * Provides attachment-related functionality
 */
class AttachmentModule extends Module {
  constructor() {
    super();
    // Import module classes (not instances)
    this.imports = [InfrastructureModule, UserModule, PostModule];
    this.providers = [
      AttachmentRepository,
      AttachmentService,
      AttachmentController
    ];
    this.exports = ['AttachmentService', 'AttachmentRepository'];
  }
}

module.exports = { AttachmentModule };
