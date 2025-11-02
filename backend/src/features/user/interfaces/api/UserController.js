const express = require('express');
const { inject } = require('@container/inject');

class UserController {
  userService = inject('UserService');
  adminMiddleware = inject('AdminMiddleware');
  combinedAuthMiddleware = inject('CombinedAuthMiddleware');

  constructor() {
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/users:
     *   get:
     *     tags: [Users]
     *     summary: Get list of users (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 10
     *       - name: search
     *         in: query
     *         schema:
     *           type: string
     *       - name: role
     *         in: query
     *         schema:
     *           type: string
     *           enum: [admin, user]
     *       - name: isBlocked
     *         in: query
     *         schema:
     *           type: boolean
     *     responses:
     *       200:
     *         description: List of users
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 users:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/User'
     *                 pagination:
     *                   type: object
     *                   properties:
     *                     page:
     *                       type: integer
     *                     limit:
     *                       type: integer
     *                     total:
     *                       type: integer
     *                     pages:
     *                       type: integer
     *       403:
     *         description: Forbidden (admin only)
     */
    this.router.get('/', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.getUsers.bind(this));

    /**
     * @swagger
     * /api/v1/users/{id}:
     *   get:
     *     tags: [Users]
     *     summary: Get user by ID
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User details
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/User'
     *       404:
     *         description: User not found
     */
    this.router.get('/:id', this.combinedAuthMiddleware.middleware, this.getUserById.bind(this));

    /**
     * @swagger
     * /api/v1/users/{id}:
     *   put:
     *     tags: [Users]
     *     summary: Update user (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               email:
     *                 type: string
     *                 format: email
     *               firstName:
     *                 type: string
     *               lastName:
     *                 type: string
     *               role:
     *                 type: string
     *                 enum: [admin, user]
     *     responses:
     *       200:
     *         description: User updated successfully
     *       403:
     *         description: Forbidden (admin only)
     *       404:
     *         description: User not found
     */
    this.router.put('/:id', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.updateUser.bind(this));

    /**
     * @swagger
     * /api/v1/users/{id}/block:
     *   post:
     *     tags: [Users]
     *     summary: Block user (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User blocked successfully
     *       403:
     *         description: Forbidden (admin only)
     *       404:
     *         description: User not found
     */
    this.router.post('/:id/block', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.blockUser.bind(this));

    /**
     * @swagger
     * /api/v1/users/{id}/unblock:
     *   post:
     *     tags: [Users]
     *     summary: Unblock user (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User unblocked successfully
     *       403:
     *         description: Forbidden (admin only)
     *       404:
     *         description: User not found
     */
    this.router.post('/:id/unblock', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.unblockUser.bind(this));

    /**
     * @swagger
     * /api/v1/users/{id}:
     *   delete:
     *     tags: [Users]
     *     summary: Delete user (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User deleted successfully
     *       403:
     *         description: Forbidden (admin only)
     *       404:
     *         description: User not found
     */
    this.router.delete('/:id', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.deleteUser.bind(this));

    /**
     * @swagger
     * /api/v1/users/stats:
     *   get:
     *     tags: [Users]
     *     summary: Get user statistics (admin only)
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     responses:
     *       200:
     *         description: User statistics
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 total:
     *                   type: integer
     *                 active:
     *                   type: integer
     *                 blocked:
     *                   type: integer
     *                 admins:
     *                   type: integer
     *       403:
     *         description: Forbidden (admin only)
     */
    this.router.get('/stats', [this.combinedAuthMiddleware.middleware, this.adminMiddleware.middleware], this.getUserStats.bind(this));
  }

  async getUsers(req, res) {
    try {
      const { page = 1, limit = 10, search = '', role, isBlocked } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        role,
        isBlocked: isBlocked !== undefined ? isBlocked === 'true' : null
      };

      const result = await this.userService.getAllUsers(options);
      
      // Convert users to safe JSON
      result.users = result.users.map(user => user.toSafeJSON());

      res.json(result);
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  }

  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const currentUserId = req.user.id;
      const isAdmin = req.user.isAdmin();

      // Users can only access their own profile unless they are admin
      if (!isAdmin && parseInt(id) !== currentUserId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const user = await this.userService.getUserById(id);
      res.json(user.toSafeJSON());
    } catch (error) {
      console.error('Get user by ID error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  }

  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const user = await this.userService.updateUser(id, updateData);
      res.json({
        message: 'User updated successfully',
        user: user.toSafeJSON()
      });
    } catch (error) {
      console.error('Update user error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async blockUser(req, res) {
    try {
      const { id } = req.params;

      const user = await this.userService.blockUser(id);
      res.json({
        message: 'User blocked successfully',
        user: user.toSafeJSON()
      });
    } catch (error) {
      console.error('Block user error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async unblockUser(req, res) {
    try {
      const { id } = req.params;

      const user = await this.userService.unblockUser(id);
      res.json({
        message: 'User unblocked successfully',
        user: user.toSafeJSON()
      });
    } catch (error) {
      console.error('Unblock user error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      await this.userService.deleteUser(id);
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getUserStats(req, res) {
    try {
      const stats = await this.userService.getUserStats();
      res.json(stats);
    } catch (error) {
      console.error('Get user stats error:', error);
      res.status(500).json({ error: 'Failed to fetch user statistics' });
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { UserController };

