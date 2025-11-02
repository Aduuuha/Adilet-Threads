const express = require("express");
const { inject } = require("@container/inject");

class AdminController {
  userService = inject("UserService");
  sessionService = inject("SessionService");
  authService = inject("AuthService");
  adminPanelAuthMiddleware = inject("AdminPanelAuthMiddleware");

  constructor() {
    this.router = express.Router();
    this.setupRoutes();
  }

  async renderWithLayout(res, view, data) {
    try {
      // Render the partial view first
      const content = await new Promise((resolve, reject) => {
        res.app.render(view, data, (err, html) => {
          if (err) reject(err);
          else resolve(html);
        });
      });

      // Render the layout with the content
      res.render("admin/layout", {
        ...data,
        body: content,
      });
    } catch (error) {
      console.error("Render with layout error:", error);
      res.status(500).render("error", { error: "Failed to render page" });
    }
  }

  // AuthService is now injected via DI container

  setupRoutes() {
    // Public routes (no authentication required)
    this.router.get("/login", this.showLogin.bind(this));
    this.router.post("/login", this.handleLogin.bind(this));

    // Protected routes (authentication required)
    this.router.get(
      "/",
      this.adminPanelAuthMiddleware.middleware,
      this.dashboard.bind(this)
    );
    this.router.get(
      "/users",
      this.adminPanelAuthMiddleware.middleware,
      this.users.bind(this)
    );
    this.router.get(
      "/users/:id",
      this.adminPanelAuthMiddleware.middleware,
      this.userDetail.bind(this)
    );
    this.router.post(
      "/users",
      this.adminPanelAuthMiddleware.middleware,
      this.createUser.bind(this)
    );
    this.router.post(
      "/users/:id/block",
      this.adminPanelAuthMiddleware.middleware,
      this.blockUser.bind(this)
    );
    this.router.post(
      "/users/:id/unblock",
      this.adminPanelAuthMiddleware.middleware,
      this.unblockUser.bind(this)
    );
    this.router.post(
      "/users/:id/delete",
      this.adminPanelAuthMiddleware.middleware,
      this.deleteUser.bind(this)
    );
    this.router.get(
      "/sessions",
      this.adminPanelAuthMiddleware.middleware,
      this.sessions.bind(this)
    );
    this.router.post(
      "/logout",
      this.adminPanelAuthMiddleware.middleware,
      this.logout.bind(this)
    );
  }

  async showLogin(req, res) {
    try {
      // If already logged in, redirect to dashboard
      if (req.session && req.session.userId) {
        return res.redirect("/admin");
      }

      res.render("admin/login", {
        title: "Admin Login",
        error: req.session.error || null,
      });

      // Clear error after displaying
      if (req.session.error) {
        delete req.session.error;
      }
    } catch (error) {
      console.error("Show login error:", error);
      res.status(500).render("error", { error: "Internal server error" });
    }
  }

  async handleLogin(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        req.session.error = "Email and password are required";
        return res.redirect("/admin/login");
      }

      const user = await this.authService.login(email, password);

      if (!user.isAdmin()) {
        req.session.error = "Admin access required";
        return res.redirect("/admin/login");
      }

      // Create session
      req.session.userId = user.id;
      req.session.user = user.toSafeJSON();

      // Track session
      await this.sessionService.createSession(user.id, req.sessionID, req);

      res.redirect("/admin");
    } catch (error) {
      console.error("Handle login error:", error);
      req.session.error = error.message;
      res.redirect("/admin/login");
    }
  }

  async dashboard(req, res) {
    try {
      const [userStats, sessionStats] = await Promise.all([
        this.userService.getUserStats(),
        this.sessionService.getDashboardStats(),
      ]);

      this.renderWithLayout(res, "admin/dashboard", {
        title: "Dashboard",
        user: req.user,
        userStats,
        sessionStats,
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).render("error", { error: "Failed to load dashboard" });
    }
  }

  async users(req, res) {
    try {
      const { page = 1, search = "", role = "", isBlocked = "" } = req.query;

      const options = {
        page: parseInt(page),
        limit: 20,
        search,
        role: role || null,
        isBlocked: isBlocked !== "" ? isBlocked === "true" : null,
      };

      const result = await this.userService.getAllUsers(options);

      this.renderWithLayout(res, "admin/users", {
        title: "Users",
        user: req.user,
        users: result.users,
        pagination: result.pagination,
        filters: { search, role, isBlocked },
        success: req.session.success || null,
        error: req.session.error || null,
      });

      // Clear messages after displaying
      delete req.session.success;
      delete req.session.error;
    } catch (error) {
      console.error("Users page error:", error);
      res.status(500).render("error", { error: "Failed to load users" });
    }
  }

  async userDetail(req, res) {
    try {
      const { id } = req.params;
      const user = await this.userService.getUserById(id);
      const sessions = await this.sessionService.getUserSessions(id);

      this.renderWithLayout(res, "admin/user-detail", {
        title: `User: ${user.getFullName()}`,
        user: req.user,
        selectedUser: user,
        sessions,
        success: req.session.success || null,
        error: req.session.error || null,
      });

      // Clear messages after displaying
      delete req.session.success;
      delete req.session.error;
    } catch (error) {
      console.error("User detail error:", error);
      if (error.message === "User not found") {
        return res.status(404).render("error", { error: "User not found" });
      }
      res.status(500).render("error", { error: "Failed to load user details" });
    }
  }

  async createUser(req, res) {
    try {
      const { email, password, firstName, lastName, role = "user" } = req.body;

      await this.authService.register({
        email,
        password,
        firstName,
        lastName,
        role,
      });

      req.session.success = "User created successfully";
      res.redirect("/admin/users");
    } catch (error) {
      console.error("Create user error:", error);
      req.session.error = error.message;
      res.redirect("/admin/users");
    }
  }

  async blockUser(req, res) {
    try {
      const { id } = req.params;
      await this.userService.blockUser(id);
      req.session.success = "User blocked successfully";
    } catch (error) {
      console.error("Block user error:", error);
      req.session.error = error.message;
    }

    res.redirect(`/admin/users/${id}`);
  }

  async unblockUser(req, res) {
    try {
      const { id } = req.params;
      await this.userService.unblockUser(id);
      req.session.success = "User unblocked successfully";
    } catch (error) {
      console.error("Unblock user error:", error);
      req.session.error = error.message;
    }

    res.redirect(`/admin/users/${id}`);
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      await this.userService.deleteUser(id);
      req.session.success = "User deleted successfully";
      res.redirect("/admin/users");
    } catch (error) {
      console.error("Delete user error:", error);
      req.session.error = error.message;
      res.redirect(`/admin/users/${id}`);
    }
  }

  async sessions(req, res) {
    try {
      const { page = 1 } = req.query;
      const options = {
        page: parseInt(page),
        limit: 30,
      };

      const sessions = await this.sessionService.getSessionHistory(options);
      const stats = await this.sessionService.getSessionStats();

      this.renderWithLayout(res, "admin/sessions", {
        title: "Sessions",
        user: req.user,
        sessions,
        stats,
        pagination: {
          page: options.page,
          hasNext: sessions.length === options.limit,
        },
      });
    } catch (error) {
      console.error("Sessions page error:", error);
      res.status(500).render("error", { error: "Failed to load sessions" });
    }
  }

  async logout(req, res) {
    try {
      // Terminate session tracking
      if (req.sessionID) {
        await this.sessionService.terminateSession(req.sessionID);
      }

      // Destroy session
      req.session.destroy((err) => {
        if (err) {
          console.error("Logout error:", err);
        }
        res.clearCookie("connect.sid");
        res.redirect("/admin/login");
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.redirect("/admin/login");
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { AdminController };
