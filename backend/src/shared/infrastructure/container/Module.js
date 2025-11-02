/**
 * Base Module class for modular DI system
 * Similar to Angular Modules
 */
class Module {
  constructor() {
    this.imports = [];
    this.providers = [];
    this.exports = [];
    this._loaded = false;
  }

  /**
   * Configure the module - register providers
   * @param {Container} container - DI container
   */
  configure(container) {
    // Override in subclasses to register providers
  }

  /**
   * Initialize the module after all dependencies are loaded
   * @param {Container} container - DI container
   * @returns {Promise<void>|void}
   */
  async onInit(container) {
    // Override in subclasses for async initialization
  }

  /**
   * Check if module is already loaded
   * @returns {boolean}
   */
  isLoaded() {
    return this._loaded;
  }

  /**
   * Mark module as loaded
   */
  markAsLoaded() {
    this._loaded = true;
  }

  /**
   * Register a provider in the module
   * Helper method for convenience
   * @param {Container} container - DI container
   * @param {Class|Function} Class - Class to register
   * @param {string} token - Token name (optional, uses class name if not provided)
   * @param {Object} options - Registration options
   */
  registerProvider(container, Class, token = null, options = {}) {
    container.bind(Class, token || Class.name, options);
  }

  /**
   * Register a singleton factory in the module
   * @param {Container} container - DI container
   * @param {string} token - Token name
   * @param {Function} factory - Factory function
   * @param {Object} options - Registration options
   */
  registerSingleton(container, token, factory, options = {}) {
    container.singleton(token, factory, options);
  }
}

module.exports = { Module };

