const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');

const { UserModule } = require('@features/user');

// Repositories
const { PostRepository } = require('./infrastructure/repositories/postRepository');
const { LikeRepository } = require('./infrastructure/repositories/likeRepository');

// Services
const { PostService } = require('./application/services/postService');

// Controllers
const { PostController } = require('./interfaces/api/postController');

/**
 * Post Module
 * Provides post-related functionality
 */
class PostModule extends Module {
  constructor() {
    super();
    // Import module classes (not instances)
    this.imports = [InfrastructureModule, UserModule];
    this.providers = [
      PostRepository,
      LikeRepository,
      PostService,
      PostController
    ];
    this.exports = ['PostService', 'PostRepository', 'LikeRepository'];
  }
}

module.exports = { PostModule };

