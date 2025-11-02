/**
 * Circular Dependency Resolver
 * Handles circular dependencies using Proxy and lazy resolution
 */
class CircularResolver {
  /**
   * Create a proxy for lazy resolution of circular dependencies
   * @param {Container} container - DI container
   * @param {string} token - Dependency token
   * @returns {Proxy} Proxy object for lazy resolution
   */
  static createLazyProxy(container, token) {
    let resolved = null;
    let resolving = false;
    let resolvePromise = null;

    return new Proxy({}, {
      get(target, prop) {
        // Lazy resolve on first access
        if (resolved === null && !resolving) {
          resolving = true;
          resolvePromise = container.resolveAsync(token)
            .then(instance => {
              resolved = instance;
              resolving = false;
              return instance[prop];
            })
            .catch(err => {
              resolving = false;
              throw err;
            });
          
          // If property access returns a function, wrap it to await resolution
          if (typeof target[prop] === 'function' || prop === 'then' || prop === 'catch') {
            return (...args) => {
              if (resolvePromise) {
                return resolvePromise.then(instance => {
                  if (typeof instance[prop] === 'function') {
                    return instance[prop](...args);
                  }
                  return instance[prop];
                });
              }
              return resolved[prop](...args);
            };
          }
          
          return resolvePromise;
        }

        // If already resolved, return property directly
        if (resolved !== null) {
          return resolved[prop];
        }

        // If resolving, return promise
        if (resolvePromise) {
          return resolvePromise.then(instance => instance[prop]);
        }

        return target[prop];
      },

      set(target, prop, value) {
        if (resolved !== null) {
          resolved[prop] = value;
        } else {
          target[prop] = value;
        }
        return true;
      },

      has(target, prop) {
        if (resolved !== null) {
          return prop in resolved;
        }
        return prop in target;
      },

      ownKeys(target) {
        if (resolved !== null) {
          return Object.keys(resolved);
        }
        return Object.keys(target);
      }
    });
  }

  /**
   * Detect circular dependencies in dependency graph
   * @param {Map} graph - Dependency graph (token -> [dependencies])
   * @returns {Array} Array of circular dependency paths
   */
  static detectCircular(graph) {
    const cycles = [];
    const visited = new Set();
    const recStack = new Set();
    const path = [];

    const dfs = (token) => {
      visited.add(token);
      recStack.add(token);
      path.push(token);

      const dependencies = graph.get(token) || [];
      
      for (const dep of dependencies) {
        if (!visited.has(dep)) {
          dfs(dep);
        } else if (recStack.has(dep)) {
          // Found cycle - extract the cycle path
          const cycleStart = path.indexOf(dep);
          if (cycleStart !== -1) {
            cycles.push([...path.slice(cycleStart), dep]);
          }
        }
      }

      path.pop();
      recStack.delete(token);
    };

    // Check all nodes
    for (const token of graph.keys()) {
      if (!visited.has(token)) {
        dfs(token);
      }
    }

    return cycles;
  }

  /**
   * Check if token is in a circular dependency
   * @param {string} token - Token to check
   * @param {Map} graph - Dependency graph
   * @returns {boolean} True if token is part of a cycle
   */
  static isInCycle(token, graph) {
    const cycles = this.detectCircular(graph);
    return cycles.some(cycle => cycle.includes(token));
  }

  /**
   * Get circular dependency path for a token
   * @param {string} token - Token to check
   * @param {Map} graph - Dependency graph
   * @returns {Array|null} Circular path or null
   */
  static getCircularPath(token, graph) {
    const cycles = this.detectCircular(graph);
    const cycle = cycles.find(c => c.includes(token));
    return cycle || null;
  }
}

module.exports = { CircularResolver };
