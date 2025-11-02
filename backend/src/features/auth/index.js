const { Module } = require('@shared/infrastructure/container/Module');
const { InfrastructureModule } = require('@shared/infrastructure');
const { UserModule } = require('@features/user');

// Repositories
const { SessionRepository } = require('./infrastructure/repositories/sessionRepository');

// Services
const { AuthService } = require('./application/services/authService');
const { SessionService } = require('./application/services/sessionService');

// Controllers
const { AuthController } = require('./interfaces/api/authController');

// Middleware
const { AuthMiddleware } = require('./interfaces/middleware/AuthMiddlewareClass');
const { CombinedAuthMiddleware } = require('./interfaces/middleware/CombinedAuthMiddleware');
/**
 * Auth Module
 * Provides authentication and session management
 */
class AuthModule extends Module {
  constructor() {
    super();
    // Import module classes (not instances)
    this.imports = [InfrastructureModule, UserModule];
    this.providers = [
      SessionRepository,
      AuthService,
      SessionService,
      AuthMiddleware,
      AuthController,
      CombinedAuthMiddleware,
    ];
    this.exports = [
      'AuthService',
      'SessionService',
      'SessionRepository',
      'AuthMiddleware',
      'CombinedAuthMiddleware',
    ];
  }
}

module.exports = { AuthModule };
