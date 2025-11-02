/**
 * Inject function for dependency injection in constructors and class fields
 * Similar to Angular's inject() or NestJS dependency injection
 * 
 * Usage:
 * const { inject } = require('@container/inject');
 * 
 * Usage in constructor:
 * class PostService {
 *   constructor() {
 *     this.postRepository = inject('PostRepository');
 *     this.userRepository = inject('UserRepository');
 *   }
 * }
 * 
 * Usage as class field:
 * class PostService {
 *   postRepository = inject('PostRepository');
 *   userRepository = inject('UserRepository');
 *   constructor() {
 *     // Fields are already initialized here
 *   }
 * }
 * 
 * Both can be mixed:
 * class PostService {
 *   postRepository = inject('PostRepository');  // Class field
 *   constructor() {
 *     this.userRepository = inject('UserRepository');  // Constructor
 *   }
 * }
 */

// Current resolving context - set during instance creation
// Use a stack to support nested injections (e.g., inject() called inside class field that calls another inject())
let contextStack = [];

/**
 * Set the current container and context during instance creation
 * @param {Container} container - DI container
 * @param {Object} context - Request context (optional)
 */
function setInjectContext(container, context = null) {
  contextStack.push({ container, context });
}

/**
 * Clear the injection context after instance creation
 */
function clearInjectContext() {
  contextStack.pop();
}

/**
 * Get the current container and context from the top of the stack
 * @returns {{container: Container, context: Object}|null}
 */
function getCurrentContext() {
  return contextStack.length > 0 ? contextStack[contextStack.length - 1] : null;
}

/**
 * Inject a dependency by token
 * @param {string|Class|Token} token - Dependency token
 * @param {Object} options - Injection options
 * @returns {*} - Resolved dependency
 */
function inject(token, options = {}) {
  // Get current context from stack
  const currentContext = getCurrentContext();
  
  // Debug: log when inject is called without context
  if (!currentContext || !currentContext.container) {
    // Check if we're in a class field initialization
    const stack = new Error().stack;
    const isClassField = stack && stack.includes('<instance_members_initializer>');
    
    throw new Error(
      'inject() can only be called during instance creation.\n' +
      'Make sure:\n' +
      '1. The class is registered in a module\'s providers array\n' +
      '2. The class is resolved through the container (not instantiated with "new" directly)\n' +
      '3. inject() is called either in the constructor or as a class field\n' +
      '4. You have imported inject: const { inject } = require("@container/inject")\n' +
      (isClassField ? '\nNOTE: Class field initialization detected - context may not be set before field initialization.' : '')
    );
  }

  try {
    if (options.async) {
      return currentContext.container.resolveAsync(token, currentContext.context);
    } else {
      return currentContext.container.resolve(token, currentContext.context);
    }
  } catch (error) {
    throw new Error(`Failed to inject dependency "${token}": ${error.message}`);
  }
}

/**
 * Inject dependency asynchronously
 * @param {string|Class|Token} token - Dependency token
 * @returns {Promise<*>} - Promise that resolves to the dependency
 */
inject.async = function(token) {
  return inject(token, { async: true });
};

module.exports = { 
  inject, 
  setInjectContext, 
  clearInjectContext
};

