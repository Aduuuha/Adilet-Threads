const { inject } = require("@container/inject");

// API Key authentication middleware (alternative to session)
class ApiKeyMiddleware {
  userRepository = inject("UserRepository");

  constructor() {
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  async execute(req, res, next) {
    try {
      // If already authenticated via session, skip API key check
      if (req.user) {
        return next();
      }

      const apiKey = req.headers["x-api-key"];
      if (!apiKey) {
        return res.status(401).json({ error: "API key required" });
      }

      const user = await this.userRepository.findByApiKey(apiKey);

      if (!user) {
        return res.status(401).json({ error: "Invalid API key" });
      }

      if (!user.canAccess()) {
        return res.status(403).json({ error: "Account is blocked" });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("API key middleware error:", error);
      res.status(500).json({ error: "Authentication failed" });
    }
  }
}

// Admin role middleware
class AdminMiddleware {
  constructor() {
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  execute(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!req.user.isAdmin()) {
      return res.status(403).json({ error: "Admin access required" });
    }

    next();
  }
}

// Optional authentication middleware (does not fail if not authenticated)
class OptionalAuthMiddleware {
  userRepository = inject("UserRepository");

  constructor() {
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  async execute(req, res, next) {
    try {
      // Check session first
      if (req.session && req.session.userId) {
        const user = await this.userRepository.findById(req.session.userId);
        if (user && user.canAccess()) {
          req.user = user;
        }
      }

      // Check API key if no session
      if (!req.user) {
        const apiKey = req.headers["x-api-key"];
        if (apiKey) {
          const user = await this.userRepository.findByApiKey(apiKey);
          if (user && user.canAccess()) {
            req.user = user;
          }
        }
      }

      next(); // Continue regardless of authentication status
    } catch (error) {
      console.error("Optional auth middleware error:", error);
      next(); // Continue even if there's an error
    }
  }
}

// Rate limiting for authentication endpoints
class AuthRateLimitMiddleware {
  constructor() {
    this.attempts = new Map();
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  execute(req, res, next) {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowMs = 15 * 60 * 1000; // 15 minutes
    const maxAttempts = 5;

    if (!this.attempts.has(ip)) {
      this.attempts.set(ip, []);
    }

    const userAttempts = this.attempts.get(ip);

    // Remove attempts outside the window
    const validAttempts = userAttempts.filter(
      (attempt) => now - attempt < windowMs
    );
    this.attempts.set(ip, validAttempts);

    if (validAttempts.length >= maxAttempts) {
      return res.status(429).json({
        error: "Too many authentication attempts. Please try again later.",
      });
    }

    // Add current attempt on failed authentication
    const originalSend = res.send;
    res.send = function (body) {
      if (res.statusCode >= 400) {
        validAttempts.push(now);
        this.attempts.set(ip, validAttempts);
      }
      originalSend.call(this, body);
    }.bind(this);

    next();
  }
}

module.exports = {
  ApiKeyMiddleware,
  AdminMiddleware,
  OptionalAuthMiddleware,
  AuthRateLimitMiddleware,
};
