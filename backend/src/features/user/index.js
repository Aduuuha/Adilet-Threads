const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');

// Repositories
const { UserRepository } = require('./infrastructure/repositories/UserRepository');

// Services
const { UserService } = require('./application/services/UserService');

// Controllers
const { UserController } = require('./interfaces/api/UserController');

/**
 * User Module
 * Provides user-related functionality
 */
class UserModule extends Module {
  constructor() {
    super();
    // Import module classes (not instances)
    this.imports = [InfrastructureModule];
    this.providers = [
      UserRepository,
      UserService,
      UserController
    ];
    this.exports = ['UserService', 'UserRepository'];
  }
}

module.exports = { UserModule };

