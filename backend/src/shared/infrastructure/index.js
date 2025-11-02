const { Module } = require("./container/Module");
const { createDatabase } = require("./database/connection");
const {
  ApiKeyMiddleware,
  AdminMiddleware,
  OptionalAuthMiddleware,
  AuthRateLimitMiddleware,
} = require("./middleware/authMiddleware");

const { UploadMiddleware } = require("./middleware/UploadMiddleware");

class InfrastructureModule extends Module {
  constructor() {
    super();
    this.providers = [
      ApiKeyMiddleware,
      AdminMiddleware,
      OptionalAuthMiddleware,
      AuthRateLimitMiddleware,
      UploadMiddleware,
    ];
    this.exports = [
      "Database",
      "ApiKeyMiddleware",
      "AdminMiddleware",
      "OptionalAuthMiddleware",
      "AuthRateLimitMiddleware",
      "UploadMiddleware",
    ];
    this._database = null;
  }

  configure(container) {
    // Register database only if not already registered
    if (container.has("Database")) {
      return; // Database already registered by another instance
    }

    // Register database as singleton with lazy initialization
    // Database will be initialized in onInit
    const moduleInstance = this;
    container.singleton(
      "Database",
      () => {
        if (!moduleInstance._database && !container.instances.has("Database")) {
          throw new Error(
            "Database not initialized. Make sure InfrastructureModule.onInit() was called."
          );
        }
        // Return from cache if exists, otherwise from module instance
        return container.instances.get("Database") || moduleInstance._database;
      },
      {
        validateTypes: false,
      }
    );
  }

  async onInit(container) {
    // Initialize database only if not already initialized
    if (container.instances && container.instances.has("Database")) {
      this._database = container.instances.get("Database");
      return;
    }

    // Initialize database asynchronously
    this._database = await createDatabase();

    // Update the singleton cache
    if (!container.instances.has("Database")) {
      container.instances.set("Database", this._database);
    } else {
      this._database = container.instances.get("Database");
    }
  }
}

module.exports = { InfrastructureModule };
