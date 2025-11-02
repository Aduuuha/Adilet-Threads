const { inject } = require('@container/inject');

class CombinedAuthMiddleware {
  userRepository = inject("UserRepository");

  constructor() {
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  async execute(req, res, next) {
    try {
      // Try session auth first
      if (req.session && req.session.userId) {
        const user = await this.userRepository.findById(req.session.userId);

        if (user && user.canAccess()) {
          req.user = user;
          return next();
        }
      }

      // If session auth failed, try API key
      const apiKey = req.headers["x-api-key"];
      if (apiKey) {
        const user = await this.userRepository.findByApiKey(apiKey);

        if (user && user.canAccess()) {
          req.user = user;
          return next();
        }
      }
      // If both failed
      return res.status(401).json({ error: "Authentication required" });
    } catch (error) {
      console.error("Combined auth middleware error:", error);
      res.status(500).json({ error: "Authentication failed" });
    }
  }
}

module.exports = { CombinedAuthMiddleware };
