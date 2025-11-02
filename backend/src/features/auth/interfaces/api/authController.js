const express = require('express');
const { inject } = require('@container/inject');

class AuthController {
  authMiddleware = inject('AuthMiddleware');
  authService    = inject('AuthService');
  sessionService = inject('SessionService');

  constructor() {
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/auth/register:
     *   post:
     *     tags: [Auth]
     *     summary: Register a new user
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - email
     *               - password
     *               - firstName
     *               - lastName
     *             properties:
     *               email:
     *                 type: string
     *                 format: email
     *               password:
     *                 type: string
     *                 minLength: 8
     *               firstName:
     *                 type: string
     *               lastName:
     *                 type: string
     *               role:
     *                 type: string
     *                 enum: [user, admin]
     *                 default: user
     *     responses:
     *       201:
     *         description: User created successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/User'
     *       400:
     *         description: Validation error
     *       409:
     *         description: User already exists
     */
    this.router.post('/register', this.register.bind(this));

    /**
     * @swagger
     * /api/v1/auth/login:
     *   post:
     *     tags: [Auth]
     *     summary: Login user
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - email
     *               - password
     *             properties:
     *               email:
     *                 type: string
     *                 format: email
     *               password:
     *                 type: string
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 user:
     *                   $ref: '#/components/schemas/User'
     *                 message:
     *                   type: string
     *       401:
     *         description: Invalid credentials
     *       403:
     *         description: Account blocked
     */
    this.router.post('/login', this.login.bind(this));

    /**
     * @swagger
     * /api/v1/auth/logout:
     *   post:
     *     tags: [Auth]
     *     summary: Logout user
     *     security:
     *       - SessionAuth: []
     *     responses:
     *       200:
     *         description: Logout successful
     *       401:
     *         description: Not authenticated
     */
    this.router.post(
      '/logout',
      this.authMiddleware.middleware,
      this.logout.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/profile:
     *   get:
     *     tags: [Auth]
     *     summary: Get current user profile
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: User profile
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/User'
     *       401:
     *         description: Not authenticated
     */
    this.router.get(
      '/profile',
      this.authMiddleware.middleware,
      this.getProfile.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/change-password:
     *   post:
     *     tags: [Auth]
     *     summary: Change user password
     *     security:
     *       - SessionAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - currentPassword
     *               - newPassword
     *             properties:
     *               currentPassword:
     *                 type: string
     *               newPassword:
     *                 type: string
     *                 minLength: 8
     *     responses:
     *       200:
     *         description: Password changed successfully
     *       400:
     *         description: Validation error
     *       401:
     *         description: Invalid current password
     */
    this.router.post(
      '/change-password',
      this.authMiddleware.middleware,
      this.changePassword.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/regenerate-api-key:
     *   post:
     *     tags: [Auth]
     *     summary: Regenerate API key
     *     security:
     *       - SessionAuth: []
     *     responses:
     *       200:
     *         description: API key regenerated
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 apiKey:
     *                   type: string
     *       401:
     *         description: Not authenticated
     */
    this.router.post('/regenerate-api-key',
      this.authMiddleware.middleware,
      this.regenerateApiKey.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/sessions:
     *   get:
     *     tags: [Auth]
     *     summary: Get current user sessions
     *     description: Returns all sessions for the authenticated user
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: List of user sessions
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 sessions:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Session'
     *                 total:
     *                   type: integer
     *                   description: Total number of sessions
     *       401:
     *         description: Not authenticated
     */
    this.router.get('/sessions',
      this.authMiddleware.middleware,
      this.getSessions.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/sessions/{sessionId}:
     *   delete:
     *     tags: [Auth]
     *     summary: Terminate a specific session
     *     description: Terminates a specific session for the authenticated user
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: sessionId
     *         in: path
     *         required: true
     *         schema:
     *           type: string
     *         description: Session ID to terminate
     *     responses:
     *       200:
     *         description: Session terminated successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Success'
     *       401:
     *         description: Not authenticated
     *       404:
     *         description: Session not found
     */
    this.router.delete('/sessions/:sessionId',
      this.authMiddleware.middleware,
      this.terminateSession.bind(this)
    );

    /**
     * @swagger
     * /api/v1/auth/sessions:
     *   delete:
     *     tags: [Auth]
     *     summary: Terminate all sessions
     *     description: Terminates all sessions for the authenticated user except the current one
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: All sessions terminated successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Success'
     *       401:
     *         description: Not authenticated
     */
    this.router.delete('/sessions',
      this.authMiddleware.middleware,
      this.terminateAllSessions.bind(this)
    );
  }

  async register(req, res) {
    try {
      const { email, password, firstName, lastName, role } = req.body;

      // Validate input
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      this.authService.validateEmail(email);
      this.authService.validatePassword(password);

      const user = await this.authService.register({
        email,
        password,
        firstName,
        lastName,
        role
      });

      res.status(201).json(user.toSafeJSON());
    } catch (error) {
      console.error('Registration error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = await this.authService.login(email, password);

      // Create session
      req.session.userId = user.id;
      req.session.user = user.toSafeJSON();

      // Track session
      await this.sessionService.createSession(user.id, req.sessionID, req);

      res.json({
        message: 'Login successful',
        user: user.toSafeJSON()
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({ error: error.message });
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
          console.error('Logout error:', err);
          return res.status(500).json({ error: 'Failed to logout' });
        }

        res.clearCookie('connect.sid');
        res.json({ message: 'Logout successful' });
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Failed to logout' });
    }
  }

  async getProfile(req, res) {
    try {
      const user = req.user;
      res.json(user.toSafeJSON());
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  }

  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new passwords are required' });
      }

      this.authService.validatePassword(newPassword);

      await this.authService.changePassword(userId, currentPassword, newPassword);

      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  async regenerateApiKey(req, res) {
    try {
      const userId = req.user.id;
      const newApiKey = await this.authService.regenerateApiKey(userId);

      res.json({
        message: 'API key regenerated successfully',
        apiKey: newApiKey
      });
    } catch (error) {
      console.error('Regenerate API key error:', error);
      res.status(500).json({ error: 'Failed to regenerate API key' });
    }
  }

  async getSessions(req, res) {
    try {
      const userId = req.user.id;
      const sessions = await this.sessionService.getUserSessions(userId);

      res.json({
        sessions: sessions.map(session => session.toJSON()),
        total: sessions.length
      });
    } catch (error) {
      console.error('Get user sessions error:', error);
      res.status(500).json({ error: 'Failed to get user sessions' });
    }
  }

  async terminateSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      // Find the session to verify it belongs to the user
      const sessions = await this.sessionService.getUserSessions(userId);
      const sessionToTerminate = sessions.find(s => s.sessionId === sessionId);

      if (!sessionToTerminate) {
        return res.status(404).json({ error: 'Session not found' });
      }

      await this.sessionService.terminateSession(sessionId);

      res.json({ message: 'Session terminated successfully' });
    } catch (error) {
      console.error('Terminate session error:', error);
      res.status(500).json({ error: 'Failed to terminate session' });
    }
  }

  async terminateAllSessions(req, res) {
    try {
      const userId = req.user.id;
      const currentSessionId = req.sessionID;

      // Get all user sessions
      const sessions = await this.sessionService.getUserSessions(userId);
      
      // Terminate all sessions except the current one
      const terminationPromises = sessions
        .filter(session => session.sessionId !== currentSessionId)
        .map(session => this.sessionService.terminateSession(session.sessionId));

      await Promise.all(terminationPromises);

      res.json({ 
        message: 'All other sessions terminated successfully',
        terminatedCount: terminationPromises.length
      });
    } catch (error) {
      console.error('Terminate all sessions error:', error);
      res.status(500).json({ error: 'Failed to terminate sessions' });
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { AuthController };
