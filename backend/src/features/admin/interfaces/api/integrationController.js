const express = require('express');
const { inject } = require('@container/inject');

/**
 * Integration Controller
 * Предназначен для server-to-server интеграций через API ключи
 * НЕ используйте эти endpoints в браузере!
 */
class IntegrationController {
  static dependencies = ['AuthService', 'SessionService', 'UserService'];
  apiKeyMiddleware = inject('ApiKeyMiddleware');
  
  constructor(authService, sessionService, userService) {
    this.authService = authService;
    this.sessionService = sessionService;
    this.userService = userService;
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/integration/profile:
     *   get:
     *     tags: [Integration]
     *     summary: Get user profile (API Key auth)
     *     description: Получить профиль пользователя используя API ключ. Только для server-to-server интеграций.
     *     security:
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: User profile
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/User'
     *       401:
     *         description: Invalid API key
     */
    this.router.get('/profile', this.apiKeyMiddleware.middleware, this.getProfile.bind(this));

    /**
     * @swagger
     * /api/v1/integration/sessions:
     *   get:
     *     tags: [Integration]
     *     summary: Get user sessions (API Key auth)
     *     description: Получить список сессий пользователя. Только для server-to-server интеграций.
     *     security:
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
     *       401:
     *         description: Invalid API key
     */
    this.router.get('/sessions', this.apiKeyMiddleware.middleware, this.getSessions.bind(this));

    /**
     * @swagger
     * /api/v1/integration/sessions/{sessionId}:
     *   delete:
     *     tags: [Integration]
     *     summary: Terminate a session (API Key auth)
     *     description: Завершить конкретную сессию. Только для server-to-server интеграций.
     *     security:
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
     *         description: Session terminated
     *       401:
     *         description: Invalid API key
     *       404:
     *         description: Session not found
     */
    this.router.delete('/sessions/:sessionId', this.apiKeyMiddleware.middleware, this.terminateSession.bind(this));

    /**
     * @swagger
     * /api/v1/integration/regenerate-api-key:
     *   post:
     *     tags: [Integration]
     *     summary: Regenerate API key
     *     description: Регенерировать API ключ. ВНИМАНИЕ - старый ключ станет недействительным!
     *     security:
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: New API key generated
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 apiKey:
     *                   type: string
     *                 message:
     *                   type: string
     *       401:
     *         description: Invalid API key
     */
    this.router.post('/regenerate-api-key', this.apiKeyMiddleware.middleware, this.regenerateApiKey.bind(this));
  }

  async getProfile(req, res) {
    try {
      const user = req.user;
      res.json(user.toJSON()); // Включаем API ключ для интеграций
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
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
      console.error('Get sessions error:', error);
      res.status(500).json({ error: 'Failed to get sessions' });
    }
  }

  async terminateSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      // Verify session belongs to user
      const sessions = await this.sessionService.getUserSessions(userId);
      const sessionToTerminate = sessions.find(s => s.sessionId === sessionId);

      if (!sessionToTerminate) {
        return res.status(404).json({ error: 'Session not found' });
      }

      await this.sessionService.terminateSession(sessionId);

      res.json({ 
        message: 'Session terminated successfully',
        sessionId 
      });
    } catch (error) {
      console.error('Terminate session error:', error);
      res.status(500).json({ error: 'Failed to terminate session' });
    }
  }

  async regenerateApiKey(req, res) {
    try {
      const userId = req.user.id;
      const newApiKey = await this.authService.regenerateApiKey(userId);

      res.json({
        message: 'API key regenerated successfully. Old key is now invalid.',
        apiKey: newApiKey
      });
    } catch (error) {
      console.error('Regenerate API key error:', error);
      res.status(500).json({ error: 'Failed to regenerate API key' });
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { IntegrationController };

