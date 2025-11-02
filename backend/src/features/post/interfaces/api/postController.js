const express = require('express');
const { inject } = require('@container/inject');

class PostController {
  postService = inject('PostService');    
  authMiddleware = inject('AuthMiddleware');
  combinedAuthMiddleware = inject('CombinedAuthMiddleware');
  adminMiddleware = inject('AdminMiddleware');

  constructor() {
    this.router = express.Router();
    this.setupRoutes();
  }

  setupRoutes() {
    /**
     * @swagger
     * /api/v1/posts:
     *   post:
     *     tags: [Posts]
     *     summary: Create a new post
     *     security:
     *       - SessionAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - content
     *             properties:
     *               content:
     *                 type: string
     *                 maxLength: 2000
     *               parentPostId:
     *                 type: integer
     *                 description: ID of original post for reposts
     *     responses:
     *       201:
     *         description: Post created successfully
     *       400:
     *         description: Invalid input
     */
    this.router.post(
      '/',
      this.authMiddleware.middleware,
      this.createPost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/feed:
     *   get:
     *     tags: [Posts]
     *     summary: Get posts feed
     *     security:
     *       - SessionAuth: []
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
     *           default: 20
     *     responses:
     *       200:
     *         description: Posts feed
     */
    this.router.get('/feed', this.authMiddleware.middleware, this.getFeed.bind(this));

    /**
     * @swagger
     * /api/v1/posts/search:
     *   get:
     *     tags: [Posts]
     *     summary: Search posts
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: q
     *         in: query
     *         required: true
     *         schema:
     *           type: string
     *           minLength: 2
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
     *         description: Search results
     */
    this.router.get(
      '/search',
      this.authMiddleware.middleware,
      this.searchPosts.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}:
     *   get:
     *     tags: [Posts]
     *     summary: Get post by ID
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post details
     *       404:
     *         description: Post not found
     */
    this.router.get(
      '/:id',
      this.authMiddleware.middleware,
      this.getPostById.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}:
     *   put:
     *     tags: [Posts]
     *     summary: Update post
     *     security:
     *       - SessionAuth: []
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
     *                 maxLength: 2000
     *     responses:
     *       200:
     *         description: Post updated successfully
     *       403:
     *         description: Not authorized to edit this post
     *       404:
     *         description: Post not found
     */
    this.router.put(
      '/:id',
      this.authMiddleware.middleware,
      this.updatePost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}:
     *   delete:
     *     tags: [Posts]
     *     summary: Delete post
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post deleted successfully
     *       403:
     *         description: Not authorized to delete this post
     *       404:
     *         description: Post not found
     */
    this.router.delete(
      '/:id',
      this.authMiddleware.middleware,
      this.deletePost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/like:
     *   post:
     *     tags: [Posts]
     *     summary: Like a post
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post liked successfully
     *       400:
     *         description: Post already liked
     *       404:
     *         description: Post not found
     */
    this.router.post(
      '/:id/like',
      this.authMiddleware.middleware,
      this.likePost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/unlike:
     *   post:
     *     tags: [Posts]
     *     summary: Unlike a post
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post unliked successfully
     *       400:
     *         description: Post not liked
     *       404:
     *         description: Post not found
     */
    this.router.post(
      '/:id/unlike',
      this.authMiddleware.middleware,
      this.unlikePost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/repost:
     *   post:
     *     tags: [Posts]
     *     summary: Repost a post
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               content:
     *                 type: string
     *                 description: Optional comment for the repost
     *     responses:
     *       201:
     *         description: Post reposted successfully
     *       400:
     *         description: Post already reposted
     *       404:
     *         description: Post not found
     */
    this.router.post(
      '/:id/repost',
      this.authMiddleware.middleware,
      this.repost.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/likes:
     *   get:
     *     tags: [Posts]
     *     summary: Get post likes
     *     security:
     *       - SessionAuth: []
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
     *         description: Post likes
     *       404:
     *         description: Post not found
     */
    this.router.get(
      '/:id/likes',
      this.authMiddleware.middleware,
      this.getPostLikes.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/reposts:
     *   get:
     *     tags: [Posts]
     *     summary: Get post reposts
     *     security:
     *       - SessionAuth: []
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
     *         description: Post reposts
     *       404:
     *         description: Post not found
     */
    this.router.get(
      '/:id/reposts',
      this.authMiddleware.middleware,
      this.getPostReposts.bind(this)
    );

    /**
     * @swagger
     * /api/v1/posts/{id}/stats:
     *   get:
     *     tags: [Posts]
     *     summary: Get post statistics
     *     security:
     *       - SessionAuth: []
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Post statistics
     *       404:
     *         description: Post not found
     */
    this.router.get(
      '/:id/stats',
      this.authMiddleware.middleware,
      this.getPostStats.bind(this)
    );

    // User-specific routes
    /**
     * @swagger
     * /api/v1/posts/user/{userId}:
     *   get:
     *     tags: [Posts]
     *     summary: Get user posts
     *     security:
     *       - SessionAuth: []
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
     *         description: User posts
     */
    this.router.get(
      '/user/:userId',
      this.authMiddleware.middleware,
      this.getUserPosts.bind(this)
    );
  }

  async createPost(req, res) {
    try {
      const userId = req.user.id;
      const postData = req.body;

      const post = await this.postService.createPost(userId, postData);
      
      res.status(201).json({
        message: 'Post created successfully',
        post: post.toJSON()
      });
    } catch (error) {
      console.error('Create post error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  async getFeed(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        userId
      };

      const result = await this.postService.getFeed(options);

      result.posts = result.posts.map(post => post.toJSON());

      res.json(result);
    } catch (error) {
      console.error('Get feed error:', error);
      res.status(500).json({ error: 'Failed to fetch feed' });
    }
  }

  async searchPosts(req, res) {
    try {
      const { q: query, page = 1, limit = 20 } = req.query;

      if (!query) {
        return res.status(400).json({ error: 'Search query is required' });
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.postService.searchPosts(query, options);
      res.json(result);
    } catch (error) {
      console.error('Search posts error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  async getPostById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const post = await this.postService.getPostById(id, userId);
      res.json(post.toJSON());
    } catch (error) {
      console.error('Get post by ID error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post' });
    }
  }

  async updatePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updateData = req.body;

      const post = await this.postService.updatePost(id, userId, updateData);
      
      res.json({
        message: 'Post updated successfully',
        post: post.toJSON()
      });
    } catch (error) {
      console.error('Update post error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only edit')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async deletePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await this.postService.deletePost(id, userId, userRole);
      
      res.json({ message: 'Post deleted successfully' });
    } catch (error) {
      console.error('Delete post error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('can only delete')) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async likePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await this.postService.likePost(id, userId);
      res.json(result);
    } catch (error) {
      console.error('Like post error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async unlikePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await this.postService.unlikePost(id, userId);
      res.json(result);
    } catch (error) {
      console.error('Unlike post error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async repost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { content = '' } = req.body;

      const repost = await this.postService.repost(id, userId, content);
      
      res.status(201).json({
        message: 'Post reposted successfully',
        repost: repost.toJSON()
      });
    } catch (error) {
      console.error('Repost error:', error);
      if (error.message === 'Original post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getPostLikes(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.postService.getPostLikes(id, options);
      res.json(result);
    } catch (error) {
      console.error('Get post likes error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post likes' });
    }
  }

  async getPostReposts(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.postService.getPostReposts(id, options);
      res.json(result);
    } catch (error) {
      console.error('Get post reposts error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post reposts' });
    }
  }

  async getPostStats(req, res) {
    try {
      const { id } = req.params;

      const stats = await this.postService.getPostStats(id);
      res.json(stats);
    } catch (error) {
      console.error('Get post stats error:', error);
      if (error.message === 'Post not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch post statistics' });
    }
  }

  async getUserPosts(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await this.postService.getUserPosts(userId, options);
      res.json(result);
    } catch (error) {
      console.error('Get user posts error:', error);
      res.status(500).json({ error: 'Failed to fetch user posts' });
    }
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = { PostController };
