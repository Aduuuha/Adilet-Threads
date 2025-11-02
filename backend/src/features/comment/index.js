const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');
const { UserModule } = require('@features/user');
const { PostModule } = require('@features/post');

// Repositories
const { CommentRepository } = require('./infrastructure/repositories/commentRepository');

// Services
const { CommentService } = require('./application/services/commentService');

// Controllers
const { CommentController } = require('./interfaces/api/commentController');

/**
 * Comment Module
 * Provides comment-related functionality
 */
class CommentModule extends Module {
  constructor() {
    super();
    // Import module classes (not instances)
    this.imports = [InfrastructureModule, UserModule, PostModule];
    this.providers = [
      CommentRepository,
      CommentService,
      CommentController
    ];
    this.exports = ['CommentService', 'CommentRepository'];
  }
}

module.exports = { CommentModule };
