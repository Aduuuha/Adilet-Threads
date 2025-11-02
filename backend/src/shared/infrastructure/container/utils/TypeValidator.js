/**
 * Type Validator for runtime type checking
 */
class TypeValidator {
  /**
   * Check if value matches expected type
   * @param {*} value - Value to check
   * @param {string|Function|Object} expectedType - Expected type (string, class, or validation object)
   * @returns {boolean} True if value matches type
   */
  static validate(value, expectedType) {
    if (expectedType === null || expectedType === undefined) {
      return true; // No type validation
    }

    // String type names
    if (typeof expectedType === 'string') {
      return this.validateByString(value, expectedType);
    }

    // Class constructors
    if (typeof expectedType === 'function') {
      return value instanceof expectedType || value.constructor === expectedType;
    }

    // Validation object
    if (typeof expectedType === 'object') {
      return this.validateByObject(value, expectedType);
    }

    return false;
  }

  /**
   * Validate by string type name
   * @private
   */
  static validateByString(value, typeName) {
    const type = typeof value;
    
    const typeMap = {
      'string': type === 'string',
      'number': type === 'number',
      'boolean': type === 'boolean',
      'function': type === 'function',
      'object': type === 'object' && value !== null,
      'array': Array.isArray(value),
      'null': value === null,
      'undefined': value === undefined,
    };

    return typeMap[typeName.toLowerCase()] || false;
  }

  /**
   * Validate by validation object
   * @private
   */
  static validateByObject(value, validationObj) {
    // Check instance of class
    if (validationObj.instanceOf) {
      if (!(value instanceof validationObj.instanceOf)) {
        return false;
      }
    }

    // Check constructor name
    if (validationObj.constructor) {
      if (value.constructor.name !== validationObj.constructor) {
        return false;
      }
    }

    // Check properties
    if (validationObj.hasProperties) {
      for (const prop of validationObj.hasProperties) {
        if (!(prop in value)) {
          return false;
        }
      }
    }

    // Check methods
    if (validationObj.hasMethods) {
      for (const method of validationObj.hasMethods) {
        if (typeof value[method] !== 'function') {
          return false;
        }
      }
    }

    // Custom validator function
    if (validationObj.validator) {
      if (typeof validationObj.validator === 'function') {
        return validationObj.validator(value);
      }
    }

    return true;
  }

  /**
   * Get type name of value
   * @param {*} value - Value to get type of
   * @returns {string} Type name
   */
  static getTypeName(value) {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (Array.isArray(value)) return 'array';
    if (value.constructor && value.constructor.name) {
      return value.constructor.name;
    }
    return typeof value;
  }

  /**
   * Validate all dependencies of a class
   * @param {Object} instance - Class instance
   * @param {Array} dependencies - Array of dependency tokens
   * @param {Map} expectedTypes - Map of token -> expected type
   * @returns {Object} Validation result
   */
  static validateDependencies(instance, dependencies, expectedTypes) {
    const errors = [];

    for (let i = 0; i < dependencies.length; i++) {
      const depToken = dependencies[i];
      const expectedType = expectedTypes.get(depToken);
      
      if (expectedType) {
        // Try to get dependency from instance
        const propName = this.getDependencyPropertyName(instance, i);
        const value = instance[propName];
        
        if (!this.validate(value, expectedType)) {
          errors.push({
            token: depToken,
            expected: expectedType,
            actual: this.getTypeName(value),
            property: propName
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get property name where dependency is stored
   * @private
   */
  static getDependencyPropertyName(instance, index) {
    // Try common naming patterns
    const constructorParams = this.getConstructorParams(instance.constructor);
    if (constructorParams && constructorParams[index]) {
      const paramName = constructorParams[index];
      // Try camelCase version
      const camelCase = paramName.charAt(0).toLowerCase() + paramName.slice(1);
      if (instance[camelCase] !== undefined) {
        return camelCase;
      }
      if (instance[paramName] !== undefined) {
        return paramName;
      }
    }
    return `dependency${index}`;
  }

  /**
   * Get constructor parameters from class
   * @private
   */
  static getConstructorParams(Class) {
    if (!Class || !Class.toString) return null;
    
    const match = Class.toString().match(/constructor\s*\(([^)]*)\)/);
    if (match && match[1]) {
      return match[1].split(',').map(p => p.trim()).filter(p => p);
    }
    return null;
  }
}

module.exports = { TypeValidator };
