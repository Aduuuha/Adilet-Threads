const { CircularResolver } = require('./utils/CircularResolver');

/**
 * Dependency Graph for analyzing and visualizing dependencies
 */
class DependencyGraph {
  constructor(container) {
    this.container = container;
    this.graph = new Map();
    this.build();
  }

  /**
   * Build dependency graph from container registrations
   */
  build() {
    this.graph.clear();

    // Get all registered tokens
    for (const [token, registration] of this.container.registrations.entries()) {
      const dependencies = this.extractDependencies(registration);
      this.graph.set(token, dependencies);
    }

    // Add dependencies from static dependencies property
    for (const [token, registration] of this.container.registrations.entries()) {
      if (registration.factory && typeof registration.factory === 'function') {
        // Check if it's a class with static dependencies
        const FactoryClass = registration.factory;
        if (FactoryClass.dependencies && Array.isArray(FactoryClass.dependencies)) {
          const existing = this.graph.get(token) || [];
          this.graph.set(token, [...existing, ...FactoryClass.dependencies]);
        }
      }
    }
  }

  /**
   * Extract dependencies from registration
   * @private
   */
  extractDependencies(registration) {
    const dependencies = [];

    // If factory is a function that takes container, we can't statically analyze
    if (registration.factory && typeof registration.factory === 'function') {
      // Check if it's a class with static dependencies
      if (registration.factory.dependencies && Array.isArray(registration.factory.dependencies)) {
        dependencies.push(...registration.factory.dependencies);
      }
      // If factory is a function with container parameter, dependencies are resolved at runtime
      // We'll need to track them dynamically
    }

    return dependencies;
  }

  /**
   * Get dependencies for a token
   * @param {string} token - Dependency token
   * @returns {Array} Array of dependency tokens
   */
  getDependencies(token) {
    return this.graph.get(token) || [];
  }

  /**
   * Get all dependents of a token (reverse dependencies)
   * @param {string} token - Dependency token
   * @returns {Array} Array of tokens that depend on this token
   */
  getDependents(token) {
    const dependents = [];
    
    for (const [key, deps] of this.graph.entries()) {
      if (deps.includes(token)) {
        dependents.push(key);
      }
    }

    return dependents;
  }

  /**
   * Check for circular dependencies
   * @returns {Array} Array of circular dependency paths
   */
  checkCircular() {
    return CircularResolver.detectCircular(this.graph);
  }

  /**
   * Check if token has circular dependencies
   * @param {string} token - Token to check
   * @returns {boolean} True if has circular dependencies
   */
  hasCircular(token) {
    return CircularResolver.isInCycle(token, this.graph);
  }

  /**
   * Get circular path for token
   * @param {string} token - Token to check
   * @returns {Array|null} Circular path or null
   */
  getCircularPath(token) {
    return CircularResolver.getCircularPath(token, this.graph);
  }

  /**
   * Visualize dependency graph
   * @param {Object} options - Visualization options
   * @param {string} options.format - 'text' or 'json'
   * @param {number} options.depth - Maximum depth to visualize
   * @returns {string|Object} Visualization
   */
  visualize(options = {}) {
    const format = options.format || 'text';
    const depth = options.depth || 10;

    if (format === 'json') {
      return this.visualizeJSON(depth);
    }

    return this.visualizeText(depth);
  }

  /**
   * Visualize as JSON
   * @private
   */
  visualizeJSON(depth) {
    const result = {};

    for (const [token, deps] of this.graph.entries()) {
      result[token] = {
        dependencies: deps,
        dependents: this.getDependents(token),
        hasCircular: this.hasCircular(token)
      };
    }

    const cycles = this.checkCircular();
    if (cycles.length > 0) {
      result._circular = cycles;
    }

    return result;
  }

  /**
   * Visualize as text tree
   * @private
   */
  visualizeText(depth) {
    const lines = [];
    const visited = new Set();

    const addNode = (token, prefix = '', isLast = true, currentDepth = 0) => {
      if (currentDepth > depth || visited.has(token)) {
        return;
      }

      visited.add(token);
      
      const marker = isLast ? '└── ' : '├── ';
      lines.push(prefix + marker + token);

      const deps = this.getDependencies(token);
      const newPrefix = prefix + (isLast ? '    ' : '│   ');

      for (let i = 0; i < deps.length; i++) {
        const isDepLast = i === deps.length - 1;
        addNode(deps[i], newPrefix, isDepLast, currentDepth + 1);
      }
    };

    // Start from root nodes (nodes with no dependencies)
    const rootNodes = Array.from(this.graph.keys()).filter(
      token => this.getDependents(token).length === 0
    );

    if (rootNodes.length === 0) {
      // If no root nodes, start with all nodes
      for (const token of this.graph.keys()) {
        if (!visited.has(token)) {
          addNode(token);
        }
      }
    } else {
      for (const token of rootNodes) {
        addNode(token);
      }
    }

    // Add circular dependencies info
    const cycles = this.checkCircular();
    if (cycles.length > 0) {
      lines.push('\n⚠️  Circular Dependencies Detected:');
      cycles.forEach((cycle, index) => {
        lines.push(`  ${index + 1}. ${cycle.join(' -> ')}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Get all tokens in graph
   * @returns {Array} Array of all tokens
   */
  getAllTokens() {
    return Array.from(this.graph.keys());
  }

  /**
   * Get statistics about dependency graph
   * @returns {Object} Statistics
   */
  getStats() {
    const cycles = this.checkCircular();
    const totalDeps = Array.from(this.graph.values()).reduce((sum, deps) => sum + deps.length, 0);

    return {
      totalTokens: this.graph.size,
      totalDependencies: totalDeps,
      averageDependencies: this.graph.size > 0 ? totalDeps / this.graph.size : 0,
      circularDependencies: cycles.length,
      circularPaths: cycles,
      nodesWithNoDeps: Array.from(this.graph.keys()).filter(
        token => this.getDependencies(token).length === 0
      ).length,
      nodesWithNoDependents: Array.from(this.graph.keys()).filter(
        token => this.getDependents(token).length === 0
      ).length
    };
  }

  /**
   * Find path from one token to another
   * @param {string} fromToken - Starting token
   * @param {string} toToken - Target token
   * @returns {Array|null} Path or null if not reachable
   */
  findPath(fromToken, toToken) {
    const visited = new Set();
    const path = [];

    const dfs = (token, target) => {
      if (token === target) {
        return [...path, token];
      }

      if (visited.has(token)) {
        return null;
      }

      visited.add(token);
      path.push(token);

      const deps = this.getDependencies(token);
      for (const dep of deps) {
        const result = dfs(dep, target);
        if (result) {
          return result;
        }
      }

      path.pop();
      return null;
    };

    return dfs(fromToken, toToken);
  }
}

module.exports = { DependencyGraph };
