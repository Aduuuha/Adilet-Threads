const { inject } = require('@container/inject');

class AdminPanelAuthMiddleware {
  userRepository = inject("UserRepository");

  constructor() {
    // Create bound version for easier usage
    this.middleware = this.execute.bind(this);
  }

  async execute(req, res, next) {
    try {
      if (!req.session || !req.session.userId) {
        return res.redirect("/admin/login");
      }

      const user = await this.userRepository.findById(req.session.userId);

      if (!user || !user.canAccess() || !user.isAdmin()) {
        req.session.destroy();
        return res.redirect("/admin/login");
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("Admin panel auth error:", error);
      res.redirect("/admin/login");
    }
  }
}

module.exports = { AdminPanelAuthMiddleware };