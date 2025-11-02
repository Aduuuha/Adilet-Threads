const express = require('express');
const { inject } = require('@container/inject');

class CommentController {
  static dependencies = ['CommentService'];
  combinedAuthMiddleware = inject('CombinedAuthMiddleware');
  
  constructor(commentService) {
    this.commentService = commentService;
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/comments:
     *   post:
     *     tags: [Comments]
     *     summary: Create a new comment
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - postId
     *               - content
     *             properties:
     *               postId:
     *                 type: integer
     *               content:
     *                 type: string
     *                 maxLength: 1000
     *               parentCommentId:
     *                 type: integer
     *                 description: ID of parent comment for replies
     *     responses:
     *       201:
     *         description: Comment created successfully
     *       400:
     *         description: Invalid input
     */
    this.router.post('/', this.combinedAuthMiddleware.middleware, this.createComment.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}:
     *   get:
     *     tags: [Comments]
     *     summary: Get comment by ID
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
     *         description: Comment details
     *       404:
     *         description: Comment not found
     */
    this.router.get('/:id', this.combinedAuthMiddleware.middleware, this.getCommentById.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}:
     *   put:
     *     tags: [Comments]
     *     summary: Update comment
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
     *               content:
     *                 type: string
     *                 maxLength: 1000
     *     responses:
     *       200:
     *         description: Comment updated successfully
     *       403:
     *         description: Not authorized to edit this comment
     *       404:
     *         description: Comment not found
     */
    this.router.put('/:id', this.combinedAuthMiddleware.middleware, this.updateComment.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}:
     *   delete:
     *     tags: [Comments]
     *     summary: Delete comment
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
     *         description: Comment deleted successfully
     *       403:
     *         description: Not authorized to delete this comment
     *       404:
     *         description: Comment not found
     */
    this.router.delete('/:id', this.combinedAuthMiddleware.middleware, this.deleteComment.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}/like:
     *   post:
     *     tags: [Comments]
     *     summary: Like a comment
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
     *         description: Comment liked successfully
     *       400:
     *         description: Comment already liked
     *       404:
     *         description: Comment not found
     */
    this.router.post('/:id/like', this.combinedAuthMiddleware.middleware, this.likeComment.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}/unlike:
     *   post:
     *     tags: [Comments]
     *     summary: Unlike a comment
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
     *         description: Comment unliked successfully
     *       400:
     *         description: Comment not liked
     *       404:
     *         description: Comment not found
     */
    this.router.post('/:id/unlike', this.combinedAuthMiddleware.middleware, this.unlikeComment.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}/replies:
     *   get:
     *     tags: [Comments]
     *     summary: Get comment replies
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 20
     *     responses:
     *       200:
     *         description: Comment replies
     *       404:
     *         description: Comment not found
     */
    this.router.get('/:id/replies', this.combinedAuthMiddleware.middleware, this.getCommentReplies.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}/likes:
     *   get:
     *     tags: [Comments]
     *     summary: Get comment likes
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 50
     *     responses:
     *       200:
     *         description: Comment likes
     *       404:
     *         description: Comment not found
     */
    this.router.get('/:id/likes', this.combinedAuthMiddleware.middleware, this.getCommentLikes.bind(this));

    /**
     * @swagger
     * /api/v1/comments/{id}/stats:
     *   get:
     *     tags: [Comments]
     *     summary: Get comment statistics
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
     *         description: Comment statistics
     *       404:
     *         description: Comment not found
     */
    this.router.get('/:id/stats', this.combinedAuthMiddleware.middleware, this.getCommentStats.bind(this));

    // Post-specific routes
    /**
     * @swagger
     * /api/v1/comments/post/{postId}:
     *   get:
     *     tags: [Comments]
     *     summary: Get post comments
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: postId
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 50
     *     responses:
     *       200:
     *         description: Post comments
     *       404:
     *         description: Post not found
     */
    this.router.get('/post/:postId', this.combinedAuthMiddleware.middleware, this.getPostComments.bind(this));

    /**
     * @swagger
     * /api/v1/comments/post/{postId}/tree:
     *   get:
     *     tags: [Comments]
     *     summary: Get post comments tree
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: postId
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 100
     *     responses:
     *       200:
     *         description: Post comments tree
     *       404:
     *         description: Post not found
     */
    this.router.get('/post/:postId/tree', this.combinedAuthMiddleware.middleware, this.getCommentTree.bind(this));

    // User-specific routes
    /**
     * @swagger
     * /api/v1/comments/user/{userId}:
     *   get:
     *     tags: [Comments]
     *     summary: Get user comments
     *     security:
     *       - SessionAuth: []
     *       - ApiKeyAuth: []
     *     parameters:
     *       - name: userId
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *       - name: page
     *         in: query
     *         schema:
     *           type: integer
     *           default: 1
     *       - name: limit
     *         in: query
     *         schema:
     *           type: integer
     *           default: 20
     *     responses:
     *       200:
     *         description: User comments
     */
    this.router.get('/user/:userId', this.combinedAuthMiddleware.middleware, this.getUserComments.bind(this));
  }

  async createComment(req, res) {
    try {
      const userId = req.user.id;
      const commentData = req.body;

      const comment = await this.commentService.createComment(userId, commentData);
      
      res.status(201).json({
        message: 'Comment created successfully',
        comment: comment.toJSON()
      });
    } catch (error) {
      console.error('Create comment error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  async getCommentById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const comment = await this.commentService.getCommentById(id, userId);
      res.json(comment.toJSON());
    } catch (error) {
      console.error('Get comment by ID error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch comment' });
    }
  }

  async updateComment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updateData = req.body;

      const comment = await this.commentService.updateComment(id, userId, updateData);
      
      res.json({
        message: 'Comment updated successfully',
        comment: comment.toJSON()
      });
    } catch (error) {
      console.error('Update comment error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only edit')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async deleteComment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await this.commentService.deleteComment(id, userId, userRole);
      
      res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
      console.error('Delete comment error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only delete')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async likeComment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await this.commentService.likeComment(id, userId);
      res.json(result);
    } catch (error) {
      console.error('Like comment error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async unlikeComment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await this.commentService.unlikeComment(id, userId);
      res.json(result);
    } catch (error) {
      console.error('Unlike comment error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getCommentReplies(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        userId
      };

      const result = await this.commentService.getCommentReplies(id, options);
      res.json(result);
    } catch (error) {
      console.error('Get comment replies error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch comment replies' });
    }
  }

  async getCommentLikes(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.commentService.getCommentLikes(id, options);
      res.json(result);
    } catch (error) {
      console.error('Get comment likes error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch comment likes' });
    }
  }

  async getCommentStats(req, res) {
    try {
      const { id } = req.params;

      const stats = await this.commentService.getCommentStats(id);
      res.json(stats);
    } catch (error) {
      console.error('Get comment stats error:', error);
      if (error.message === 'Comment not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch comment statistics' });
    }
  }

  async getPostComments(req, res) {
    try {
      const { postId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const userId = req.user.id;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        userId
      };

      const result = await this.commentService.getPostComments(postId, options);
      res.json(result);
    } catch (error) {
      console.error('Get post comments error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post comments' });
    }
  }

  async getCommentTree(req, res) {
    try {
      const { postId } = req.params;
      const { limit = 100 } = req.query;

      const options = {
        limit: parseInt(limit)
      };

      const result = await this.commentService.getCommentTree(postId, options);
      res.json(result);
    } catch (error) {
      console.error('Get comment tree error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch comment tree' });
    }
  }

  async getUserComments(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.commentService.getUserComments(userId, options);
      res.json(result);
    } catch (error) {
      console.error('Get user comments error:', error);
      res.status(500).json({ error: 'Failed to fetch user comments' });
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { CommentController };
