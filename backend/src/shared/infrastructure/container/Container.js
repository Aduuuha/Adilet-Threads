const { Token } = require('./Token');
const { RequestContext } = require('./RequestContext');
const { DependencyGraph } = require('./DependencyGraph');
const { TypeValidator } = require('./utils/TypeValidator');
const { CircularResolver } = require('./utils/CircularResolver');
const { setInjectContext, clearInjectContext } = require('./inject');

/**
 * Dependency Injection Container
 * Advanced container with support for scopes, async init, lifecycle hooks, and more
 */
class Container {
  constructor(parent = null) {
    this.parent = parent;
    this.registrations = new Map();
    this.instances = new Map();
    this.requestContexts = new WeakMap(); // For request-scoped dependencies
    this.resolving = new Set();
    this.asyncInstances = new Map(); // Promise cache for async singletons
    this.debugMode = false;
    this.stats = {
      registrations: 0,
      resolutions: 0,
      errors: 0
    };
    this.hooks = {
      onCreated: new Map(),
      onDestroyed: new Map(),
      onResolved: new Map()
    };
  }

  // ==================== Registration Methods ====================

  /**
   * Register a dependency
   */
  register(token, factory, options = {}) {
    const normalizedToken = this.normalizeToken(token);
    const lifecycle = options.lifecycle || 'singleton';
    const condition = options.condition || null;
    const validateTypes = options.validateTypes || false;
    const expectedTypes = options.expectedTypes || null;
    const allowCircular = options.allowCircular || false;
    const onCreated = options.onCreated || null;
    const onDestroyed = options.onDestroyed || null;
    const onResolved = options.onResolved || null;

    // Check condition
    if (condition !== null) {
      const shouldRegister = typeof condition === 'function' ? condition(this) : condition;
      if (!shouldRegister) {
        if (this.debugMode) {
          this.log(`Skipping registration of ${normalizedToken} (condition not met)`);
        }
        return this;
      }
    }

    if (this.registrations.has(normalizedToken)) {
      // Allow override if explicitly requested
      if (options.override) {
        if (this.debugMode) {
          this.log(`Overriding registration of ${normalizedToken}`);
        }
        // Remove existing registration before re-registering
        this.registrations.delete(normalizedToken);
      } else {
        // Skip if already registered (idempotent registration)
        if (this.debugMode) {
          this.log(`Skipping registration of ${normalizedToken} - already registered`);
        }
        return this;
      }
    }

    this.registrations.set(normalizedToken, {
      factory,
      lifecycle,
      token: normalizedToken,
      condition,
      validateTypes,
      expectedTypes,
      allowCircular,
      onCreated,
      onDestroyed,
      onResolved
    });

    // Store hooks
    if (onCreated) {
      this.hooks.onCreated.set(normalizedToken, onCreated);
    }
    if (onDestroyed) {
      this.hooks.onDestroyed.set(normalizedToken, onDestroyed);
    }
    if (onResolved) {
      this.hooks.onResolved.set(normalizedToken, onResolved);
    }

    this.stats.registrations++;
    
    if (this.debugMode) {
      this.log(`Registered: ${normalizedToken} (${lifecycle})`);
    }

    return this;
  }

  /**
   * Register as singleton
   */
  singleton(token, factory, options = {}) {
    return this.register(token, factory, { ...options, lifecycle: 'singleton' });
  }

  /**
   * Register as transient
   */
  transient(token, factory, options = {}) {
    return this.register(token, factory, { ...options, lifecycle: 'transient' });
  }

  /**
   * Register as request-scoped
   */
  requestScope(token, factory, options = {}) {
    return this.register(token, factory, { ...options, lifecycle: 'request' });
  }

  /**
   * Register with condition
   */
  registerWhen(token, factory, condition, options = {}) {
    return this.register(token, factory, { ...options, condition });
  }

  /**
   * Register lazy loaded dependency
   */
  lazy(token, factory, options = {}) {
    const wrappedFactory = () => {
      let instance = null;
      return () => {
        if (instance === null) {
          if (typeof factory === 'function') {
            if (factory.length > 0) {
              instance = factory(this);
            } else {
              instance = factory();
            }
          } else {
            instance = factory;
          }
        }
        return instance;
      };
    };

    return this.register(token, wrappedFactory, { ...options, lifecycle: 'lazy' });
  }

  /**
   * Bind class with automatic dependency resolution
   * Supports:
   * - Static dependencies array (old way)
   * - inject() function in constructor
   * - inject() as class fields (new way)
   * - Mix of class fields and constructor inject()
   */
  bind(Class, tokenName = null, options = {}) {
    const token = tokenName || Class.name;
    
    // Check if already registered (skip if already bound)
    if (this.has(token) && !options.override) {
      if (this.debugMode) {
        this.log(`Skipping registration of ${token} - already registered`);
      }
      return this;
    }
    
    const factory = (container, context) => {
      let instance;
      
      // CRITICAL: Set inject context BEFORE creating instance
      // This allows inject() to work in class fields which are initialized
      // synchronously during 'new Class()', but before constructor runs
      // IMPORTANT: Must be synchronous and before 'new Class()'
      // IMPORTANT: context must be set synchronously in the same call stack
      setInjectContext(container, context);
      
      // Verify context is set (debugging only - remove in production)
      // This should never fail if setInjectContext works correctly
      
      try {
        if (Class.dependencies && Array.isArray(Class.dependencies)) {
          // Old way: static dependencies array
          const dependencies = Class.dependencies.map(depToken => {
            return container.resolve(depToken, context);
          });
          instance = new Class(...dependencies);
        } else {
          // New way: inject() function in constructor or class fields
          // Class fields are initialized before constructor, but after
          // the inject context is set, so they can use inject()
          instance = new Class();
        }
        
        // Type validation
        if (options.validateTypes && options.expectedTypes) {
          const validation = TypeValidator.validateDependencies(
            instance,
            Class.dependencies || [],
            new Map(Object.entries(options.expectedTypes))
          );
          if (!validation.valid) {
            throw new Error(`Type validation failed for ${token}: ${JSON.stringify(validation.errors)}`);
          }
        }
        
        return instance;
      } finally {
        // Always clear inject context after instance creation
        clearInjectContext();
      }
    };

    return this.singleton(token, factory, options);
  }

  /**
   * Bind token to another token (alias)
   */
  bindTo(token, targetToken) {
    const normalizedToken = this.normalizeToken(token);
    const normalizedTarget = this.normalizeToken(targetToken);
    
    const factory = (container) => container.resolve(normalizedTarget);
    
    return this.singleton(normalizedToken, factory);
  }

  // ==================== Resolution Methods ====================

  /**
   * Resolve dependency (synchronous)
   */
  resolve(token, context = null) {
    const normalizedToken = this.normalizeToken(token);
    
    if (this.debugMode) {
      this.log(`Resolving: ${normalizedToken}`);
    }

    // Check parent container if not found
    if (!this.registrations.has(normalizedToken) && this.parent) {
      return this.parent.resolve(token, context);
    }

    const registration = this.registrations.get(normalizedToken);
    if (!registration) {
      const error = new Error(`Dependency ${normalizedToken} is not registered`);
      this.stats.errors++;
      throw error;
    }

    // Check condition at resolution time
    if (registration.condition !== null) {
      const shouldResolve = typeof registration.condition === 'function' 
        ? registration.condition(this, context) 
        : registration.condition;
      if (!shouldResolve) {
        throw new Error(`Dependency ${normalizedToken} condition not met`);
      }
    }

    // Handle different lifecycles
    if (registration.lifecycle === 'request') {
      return this.resolveRequestScoped(normalizedToken, registration, context);
    }

    if (registration.lifecycle === 'lazy') {
      const lazyFactory = registration.factory();
      return lazyFactory();
    }

    // Check for circular dependency
    if (this.resolving.has(normalizedToken) && !registration.allowCircular) {
      const circularPath = Array.from(this.resolving).concat(normalizedToken);
      
      // Try to resolve with proxy if circular
      if (registration.allowCircular === false) {
        if (this.debugMode) {
          this.log(`Circular dependency detected for ${normalizedToken}, using proxy`);
        }
        return CircularResolver.createLazyProxy(this, normalizedToken);
      }
      
      throw new Error(`Circular dependency detected: ${circularPath.join(' -> ')}`);
    }

    // For singleton, check cache
    if (registration.lifecycle === 'singleton') {
      if (this.instances.has(normalizedToken)) {
        if (this.debugMode) {
          this.log(`Cache hit: ${normalizedToken}`);
        }
        return this.instances.get(normalizedToken);
      }
    }

    this.resolving.add(normalizedToken);
    this.stats.resolutions++;

    try {
      let instance = this.createInstance(normalizedToken, registration, context);

      // Cache singleton
      if (registration.lifecycle === 'singleton') {
        this.instances.set(normalizedToken, instance);
      }

      // Call onCreated hook
      if (registration.onCreated) {
        const hookResult = registration.onCreated(instance, this, context);
        if (hookResult instanceof Promise) {
          // Handle async hook
          hookResult.catch(err => {
            this.stats.errors++;
            if (this.debugMode) {
              this.log(`Error in onCreated hook for ${normalizedToken}: ${err.message}`);
            }
          });
        }
      }

      // Call onResolved hook
      if (registration.onResolved) {
        registration.onResolved(instance, this, context);
      }

      return instance;
    } catch (error) {
      this.stats.errors++;
      if (this.debugMode) {
        this.log(`Error resolving ${normalizedToken}: ${error.message}`);
      }
      throw error;
    } finally {
      this.resolving.delete(normalizedToken);
    }
  }

  /**
   * Resolve dependency asynchronously
   */
  async resolveAsync(token, context = null) {
    const normalizedToken = this.normalizeToken(token);

    // Check parent container
    if (!this.registrations.has(normalizedToken) && this.parent) {
      return this.parent.resolveAsync(token, context);
    }

    const registration = this.registrations.get(normalizedToken);
    if (!registration) {
      throw new Error(`Dependency ${normalizedToken} is not registered`);
    }

    // For async singleton, check promise cache
    if (registration.lifecycle === 'singleton' && this.asyncInstances.has(normalizedToken)) {
      return this.asyncInstances.get(normalizedToken);
    }

    // Check for circular dependency
    if (this.resolving.has(normalizedToken) && !registration.allowCircular) {
      if (registration.allowCircular === false) {
        return CircularResolver.createLazyProxy(this, normalizedToken);
      }
      
      const circularPath = Array.from(this.resolving).concat(normalizedToken);
      throw new Error(`Circular dependency detected: ${circularPath.join(' -> ')}`);
    }

    // For singleton, check cache
    if (registration.lifecycle === 'singleton') {
      if (this.instances.has(normalizedToken)) {
        return this.instances.get(normalizedToken);
      }
    }

    this.resolving.add(normalizedToken);

    try {
      const instancePromise = this.createInstanceAsync(normalizedToken, registration, context);
      
      // Cache promise for singleton
      if (registration.lifecycle === 'singleton') {
        this.asyncInstances.set(normalizedToken, instancePromise);
      }

      const instance = await instancePromise;

      // Cache resolved instance
      if (registration.lifecycle === 'singleton') {
        this.instances.set(normalizedToken, instance);
        this.asyncInstances.delete(normalizedToken);
      }

      // Call hooks
      if (registration.onCreated) {
        await Promise.resolve(registration.onCreated(instance, this, context));
      }

      if (registration.onResolved) {
        registration.onResolved(instance, this, context);
      }

      return instance;
    } finally {
      this.resolving.delete(normalizedToken);
    }
  }

  /**
   * Resolve with proxy for circular dependencies
   */
  resolveWithProxy(token, context = null) {
    const normalizedToken = this.normalizeToken(token);
    return CircularResolver.createLazyProxy(this, normalizedToken);
  }

  /**
   * Create instance from registration
   * @private
   */
  createInstance(normalizedToken, registration, context) {
    if (typeof registration.factory !== 'function') {
      return registration.factory;
    }

    // Factory function with container parameter
    if (registration.factory.length > 0) {
      // Check if it takes context as second parameter
      if (registration.factory.length > 1 && context !== null) {
        return registration.factory(this, context);
      }
      return registration.factory(this);
    }

    // Class constructor
    const FactoryClass = registration.factory;
    if (FactoryClass.prototype && FactoryClass.name) {
      // Set inject context before creating instance
      // This allows inject() to work in class fields and constructor
      setInjectContext(this, context);
      try {
        if (FactoryClass.dependencies && Array.isArray(FactoryClass.dependencies)) {
          // Old way: static dependencies array
          const dependencies = FactoryClass.dependencies.map(depToken => {
            return this.resolve(depToken, context);
          });
          return new FactoryClass(...dependencies);
        } else {
          // New way: inject() function in constructor or class fields
          // Class fields are initialized before constructor, so context must be set first
          return new FactoryClass();
        }
      } finally {
        clearInjectContext();
      }
    }

    // Regular function
    return registration.factory();
  }

  /**
   * Create instance asynchronously
   * @private
   */
  async createInstanceAsync(normalizedToken, registration, context) {
    if (typeof registration.factory !== 'function') {
      return registration.factory;
    }

    // Async factory function
    if (registration.factory.length > 0) {
      // Factory function - it should handle inject context itself
      // The factory created by provider() already sets context before creating instance
      const result = registration.factory.length > 1 && context !== null
        ? registration.factory(this, context)
        : registration.factory(this);
      
      // Check if result is a Promise
      if (result instanceof Promise) {
        return await result;
      }
      return result;
    }

    // Class constructor (synchronous) - need to set inject context here too
    // This path is used when factory is a class directly (not wrapped in a factory function)
    const FactoryClass = registration.factory;
    if (FactoryClass.prototype && FactoryClass.name) {
      // Set inject context before creating instance (same as in createInstance)
      setInjectContext(this, context);
      try {
        const instance = FactoryClass.dependencies && Array.isArray(FactoryClass.dependencies)
          ? (() => {
              const dependencies = FactoryClass.dependencies.map(depToken => {
                return this.resolve(depToken, context);
              });
              return new FactoryClass(...dependencies);
            })()
          : new FactoryClass();
        
        // If instance has async initialization
        if (instance && typeof instance.init === 'function') {
          await instance.init();
        }
        
        return instance;
      } finally {
        clearInjectContext();
      }
    }

    // Regular function
    return registration.factory();
  }

  /**
   * Resolve request-scoped dependency
   * @private
   */
  resolveRequestScoped(normalizedToken, registration, context) {
    if (!context || !context.requestId) {
      throw new Error('Request context required for request-scoped dependencies');
    }

    // Get or create request context
    let requestContext = this.requestContexts.get(context);
    if (!requestContext) {
      requestContext = new RequestContext(context.requestId);
      this.requestContexts.set(context, requestContext);
    }

    // Check if already resolved in this request
    if (requestContext.has(normalizedToken)) {
      return requestContext.get(normalizedToken);
    }

    // Resolve and cache in request context
    const instance = this.createInstance(normalizedToken, registration, context);
    requestContext.set(normalizedToken, instance);

    if (registration.onCreated) {
      registration.onCreated(instance, this, context);
    }

    return instance;
  }

  // ==================== Request Context Methods ====================

  /**
   * Create request context
   */
  createRequestContext(requestId) {
    const context = { requestId, container: this };
    const requestContext = new RequestContext(requestId);
    this.requestContexts.set(context, requestContext);
    return context;
  }

  /**
   * Clear request context
   */
  clearRequestContext(context) {
    const requestContext = this.requestContexts.get(context);
    if (requestContext) {
      // Call onDestroyed hooks for request-scoped instances
      for (const [token, instance] of requestContext.getAll()) {
        const registration = this.registrations.get(token);
        if (registration && registration.onDestroyed) {
          try {
            registration.onDestroyed(instance, this, context);
          } catch (err) {
            if (this.debugMode) {
              this.log(`Error in onDestroyed hook for ${token}: ${err.message}`);
            }
          }
        }
      }
      requestContext.clear();
    }
    this.requestContexts.delete(context);
  }

  // ==================== Nested Containers ====================

  /**
   * Create child container
   */
  createChild() {
    return new Container(this);
  }

  // ==================== Module Loading ====================

  /**
   * Loaded modules cache
   * @private
   */
  static _loadedModules = new WeakMap();

  /**
   * Load a module into the container
   * @param {Module} module - Module instance to load
   * @param {Set} loadingModules - Set of modules currently being loaded (for cycle detection)
   * @returns {Promise<void>}
   */
  async loadModule(module, loadingModules = new Set()) {
    if (!module || typeof module.configure !== 'function') {
      throw new Error('Invalid module: must be an instance of Module');
    }

    // Check if already loaded
    const containerModules = Container._loadedModules.get(this) || new Set();
    if (containerModules.has(module) || module.isLoaded()) {
      if (this.debugMode) {
        this.log(`Module ${module.constructor.name} already loaded`);
      }
      return;
    }

    // Check for circular imports
    if (loadingModules.has(module)) {
      const cycle = Array.from(loadingModules).map(m => m.constructor.name).concat(module.constructor.name);
      throw new Error(`Circular module dependency detected: ${cycle.join(' -> ')}`);
    }

    loadingModules.add(module);

    try {
      // Load imports first
      if (module.imports && Array.isArray(module.imports)) {
        for (const importedModule of module.imports) {
          // Support module classes (constructors), module instances, and factory functions
          let moduleToLoad;
          if (typeof importedModule === 'function') {
            // Check if it's a module class (constructor) or factory function
            if (importedModule.prototype && typeof importedModule.prototype.configure === 'function') {
              // It's a module class, instantiate it
              moduleToLoad = new importedModule();
            } else {
              // It's a factory function
              moduleToLoad = importedModule();
            }
          } else {
            // It's already an instance
            moduleToLoad = importedModule;
          }
          await this.loadModule(moduleToLoad, loadingModules);
        }
      }

      // Configure the module
      const configureResult = module.configure(this);
      if (configureResult instanceof Promise) {
        await configureResult;
      }

      // Register providers from module
      if (module.providers && Array.isArray(module.providers)) {
        for (const provider of module.providers) {
          if (typeof provider === 'function') {
            // If it's a class with dependencies
            // Check if already registered to avoid duplicate registration
            const token = provider.name;
            if (!this.has(token)) {
              this.bind(provider);
            } else if (this.debugMode) {
              this.log(`Skipping provider ${token} - already registered`);
            }
          } else if (typeof provider === 'object' && provider.token) {
            // If it's a provider object { token, factory, options }
            const { token, factory, options = {} } = provider;
            
            // Check if already registered
            if (this.has(token)) {
              if (this.debugMode) {
                this.log(`Skipping provider ${token} - already registered`);
              }
              continue;
            }
            
            if (provider.lifecycle === 'transient') {
              this.transient(token, factory, options);
            } else if (provider.lifecycle === 'request') {
              this.requestScope(token, factory, options);
            } else if (provider.lifecycle === 'lazy') {
              this.lazy(token, factory, options);
            } else {
              this.singleton(token, factory, options);
            }
          }
        }
      }

      // Initialize module
      await module.onInit(this);

      // Mark as loaded
      module.markAsLoaded();
      containerModules.add(module);
      Container._loadedModules.set(this, containerModules);

      // Export providers from this module
      // Exported providers are available to modules that import this module
      if (module.exports && Array.isArray(module.exports)) {
        // Exports are tracked but don't require special handling
        // The providers are already registered in the container
        if (this.debugMode) {
          this.log(`Module ${module.constructor.name} exported: ${module.exports.join(', ')}`);
        }
      }

      if (this.debugMode) {
        this.log(`Module ${module.constructor.name} loaded successfully`);
      }

      loadingModules.delete(module);
    } catch (error) {
      loadingModules.delete(module);
      this.stats.errors++;
      throw error;
    }
  }

  /**
   * Load multiple modules
   * @param {Array<Module>} modules - Array of module instances to load
   * @returns {Promise<void>}
   */
  async loadModules(modules) {
    if (!Array.isArray(modules)) {
      throw new Error('loadModules expects an array of modules');
    }

    for (const module of modules) {
      await this.loadModule(module);
    }
  }

  /**
   * Load a module lazily (only when needed)
   * @param {Function} moduleFactory - Factory function that returns a module instance
   * @returns {Promise<Module>}
   */
  async loadModuleLazy(moduleFactory) {
    if (typeof moduleFactory !== 'function') {
      throw new Error('loadModuleLazy expects a factory function');
    }

    const module = moduleFactory();
    await this.loadModule(module);
    return module;
  }

  /**
   * Check if a module is loaded
   * @param {Module} module - Module instance to check
   * @returns {boolean}
   */
  isModuleLoaded(module) {
    const containerModules = Container._loadedModules.get(this) || new Set();
    return containerModules.has(module) || module.isLoaded();
  }

  // ==================== Dependency Graph ====================

  /**
   * Get dependency graph
   */
  getDependencyGraph() {
    return new DependencyGraph(this);
  }

  /**
   * Visualize dependency graph
   */
  visualize(options = {}) {
    return this.getDependencyGraph().visualize(options);
  }

  /**
   * Check for circular dependencies
   */
  checkCircular() {
    return this.getDependencyGraph().checkCircular();
  }

  // ==================== Debugging Tools ====================

  /**
   * Enable/disable debug mode
   */
  debug(enabled = true) {
    this.debugMode = enabled;
    return this;
  }

  /**
   * Log debug message
   * @private
   */
  log(message) {
    if (this.debugMode) {
      console.log(`[DI Container] ${message}`);
    }
  }

  /**
   * List all registered dependencies
   */
  list() {
    const result = [];
    for (const [token, registration] of this.registrations.entries()) {
      result.push({
        token,
        lifecycle: registration.lifecycle,
        hasCondition: registration.condition !== null,
        validateTypes: registration.validateTypes,
        allowCircular: registration.allowCircular,
        hasHooks: {
          onCreated: !!registration.onCreated,
          onDestroyed: !!registration.onDestroyed,
          onResolved: !!registration.onResolved
        }
      });
    }
    return result;
  }

  /**
   * Get statistics
   */
  getStats() {
    const graph = this.getDependencyGraph();
    const graphStats = graph.getStats();
    
    return {
      ...this.stats,
      ...graphStats,
      debugMode: this.debugMode,
      requestContexts: this.requestContexts ? 'WeakMap' : 0
    };
  }

  /**
   * Trace resolution of dependency
   */
  trace(token) {
    const normalizedToken = this.normalizeToken(token);
    const path = [];
    const visited = new Set();

    const traceResolution = (token, depth = 0) => {
      if (depth > 20 || visited.has(token)) {
        return; // Prevent infinite recursion
      }

      visited.add(token);
      path.push({ token, depth });

      const registration = this.registrations.get(token);
      if (!registration) {
        return;
      }

      // Get dependencies
      if (registration.factory && typeof registration.factory === 'function') {
        const FactoryClass = registration.factory;
        if (FactoryClass.dependencies && Array.isArray(FactoryClass.dependencies)) {
          for (const dep of FactoryClass.dependencies) {
            traceResolution(dep, depth + 1);
          }
        }
      }

      visited.delete(token);
    };

    traceResolution(normalizedToken);

    return path;
  }

  // ==================== Type Validation ====================

  /**
   * Validate all dependencies
   */
  validate() {
    const errors = [];

    for (const [token, registration] of this.registrations.entries()) {
      if (registration.validateTypes && registration.expectedTypes) {
        try {
          // Try to resolve
          const instance = this.resolve(token);
          
          // Validate types
          if (registration.factory && typeof registration.factory === 'function') {
            const FactoryClass = registration.factory;
            if (FactoryClass.dependencies && Array.isArray(FactoryClass.dependencies)) {
              const validation = TypeValidator.validateDependencies(
                instance,
                FactoryClass.dependencies,
                new Map(Object.entries(registration.expectedTypes))
              );
              
              if (!validation.valid) {
                errors.push({
                  token,
                  errors: validation.errors
                });
              }
            }
          }
        } catch (err) {
          errors.push({
            token,
            error: err.message
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // ==================== Utility Methods ====================

  /**
   * Check if token is registered
   */
  has(token) {
    const normalizedToken = this.normalizeToken(token);
    if (this.registrations.has(normalizedToken)) {
      return true;
    }
    if (this.parent) {
      return this.parent.has(token);
    }
    return false;
  }

  /**
   * Clear all registrations and instances
   */
  clear() {
    this.registrations.clear();
    this.instances.clear();
    this.asyncInstances.clear();
    this.resolving.clear();
    this.hooks.onCreated.clear();
    this.hooks.onDestroyed.clear();
    this.hooks.onResolved.clear();
    this.stats = {
      registrations: 0,
      resolutions: 0,
      errors: 0
    };
  }

  /**
   * Normalize token to string
   * @private
   */
  normalizeToken(token) {
    if (token instanceof Token) {
      // Resolve alias if present
      return token.resolve().toString();
    }
    if (typeof token === 'string') {
      return token;
    }
    if (typeof token === 'symbol') {
      return token.toString();
    }
    if (typeof token === 'function') {
      return token.name || token.toString();
    }
    throw new Error(`Invalid token type: ${typeof token}`);
  }
}

module.exports = { Container };