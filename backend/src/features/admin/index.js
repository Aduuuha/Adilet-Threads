const { Module } = require("@shared/infrastructure/container/Module");
const { AuthModule } = require("@features/auth");
const { UserModule } = require("@features/user");

// Controllers
const { AdminController } = require("./interfaces/web/adminController");
const {
  IntegrationController,
} = require("./interfaces/api/integrationController");
const {
  AdminPanelAuthMiddleware,
} = require("./interfaces/middleware/AdminPanelAuthMiddleware");
/**
 * Admin Module
 * Provides admin panel and integration functionality
 */
class AdminModule extends Module {
  constructor() {
    super();
    this.imports = [AuthModule, UserModule];
    this.providers = [
      AdminController,
      IntegrationController,
      AdminPanelAuthMiddleware,
    ];
    this.exports = [
      "AdminController",
      "IntegrationController",
      "AdminPanelAuthMiddleware",
    ];
  }
}

module.exports = { AdminModule };
