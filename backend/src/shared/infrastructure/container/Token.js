/**
 * Token class for dependency identification
 * Provides a way to create unique identifiers for dependencies
 */
class Token {
  /**
   * Create a token from a string or symbol
   * @param {string|symbol} value - The identifier value
   * @param {Object} options - Token options
   * @param {Token} options.alias - Alias token to bind to
   * @returns {Token} Token instance
   */
  constructor(value, options = {}) {
    if (typeof value === 'string' || typeof value === 'symbol') {
      this.value = value;
      this.alias = options.alias || null;
    } else {
      throw new Error('Token value must be a string or symbol');
    }
  }

  /**
   * Create a token from a string
   * @param {string} name - The token name
   * @param {Object} options - Token options
   * @returns {Token} Token instance
   */
  static string(name, options = {}) {
    return new Token(name, options);
  }

  /**
   * Create a token from a symbol
   * @param {string} description - The symbol description
   * @param {Object} options - Token options
   * @returns {Token} Token instance
   */
  static symbol(description, options = {}) {
    return new Token(Symbol(description), options);
  }

  /**
   * Create a token that is an alias for another token
   * @param {string|Token} aliasFor - Token to alias
   * @param {string} name - Alias name
   * @returns {Token} Token instance
   */
  static alias(aliasFor, name) {
    const targetToken = aliasFor instanceof Token ? aliasFor : new Token(aliasFor);
    return new Token(name, { alias: targetToken });
  }

  /**
   * Get string representation of the token
   * @returns {string} String representation
   */
  toString() {
    if (typeof this.value === 'symbol') {
      return this.value.toString();
    }
    return this.value;
  }

  /**
   * Get the actual token (follows aliases)
   * @returns {Token} Resolved token
   */
  resolve() {
    return this.alias ? this.alias.resolve() : this;
  }

  /**
   * Check if two tokens are equal
   * @param {Token|string|symbol} other - Other token to compare
   * @returns {boolean} True if tokens are equal
   */
  equals(other) {
    if (other instanceof Token) {
      return this.resolve().value === other.resolve().value;
    }
    if (typeof other === 'string' || typeof other === 'symbol') {
      return this.resolve().value === other;
    }
    return false;
  }
}

module.exports = { Token };
