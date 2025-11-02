/**
 * Request Context for managing request-scoped dependencies
 */
class RequestContext {
  constructor(requestId) {
    this.requestId = requestId;
    this.instances = new Map();
    this.createdAt = Date.now();
  }

  /**
   * Get instance from context
   * @param {string} token - Dependency token
   * @returns {*} Instance or undefined
   */
  get(token) {
    return this.instances.get(token);
  }

  /**
   * Set instance in context
   * @param {string} token - Dependency token
   * @param {*} instance - Instance to store
   */
  set(token, instance) {
    this.instances.set(token, instance);
  }

  /**
   * Check if instance exists in context
   * @param {string} token - Dependency token
   * @returns {boolean} True if exists
   */
  has(token) {
    return this.instances.has(token);
  }

  /**
   * Clear all instances from context
   */
  clear() {
    this.instances.clear();
  }

  /**
   * Get all instances in context
   * @returns {Map} Map of all instances
   */
  getAll() {
    return new Map(this.instances);
  }

  /**
   * Get statistics about context
   * @returns {Object} Statistics
   */
  getStats() {
    return {
      requestId: this.requestId,
      instanceCount: this.instances.size,
      createdAt: this.createdAt,
      age: Date.now() - this.createdAt,
      tokens: Array.from(this.instances.keys())
    };
  }
}

module.exports = { RequestContext };
