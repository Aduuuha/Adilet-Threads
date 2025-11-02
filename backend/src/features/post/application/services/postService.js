const { Post } = require('../../domain/entities/Post');
const { inject } = require('@container/inject');

class PostService {
  postRepository = inject('PostRepository');
  userRepository = inject('UserRepository');
  likeRepository = inject('LikeRepository');
  commentRepository = inject('CommentRepository');
  attachmentRepository = inject('AttachmentRepository');
  
  constructor() {}

  async createPost(userId, postData) {
    // Проверяем существование пользователя
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.canAccess()) {
      throw new Error('User is blocked and cannot create posts');
    }

    // Валидируем контент
    if (!postData.content || postData.content.trim().length === 0) {
      throw new Error('Post content cannot be empty');
    }

    if (postData.content.length > 2000) {
      throw new Error('Post content is too long (max 2000 characters)');
    }

    const now = new Date();
    const post = new Post({
      userId,
      content: postData.content.trim(),
      parentPostId: postData.parentPostId || null,
      isRepost: Boolean(postData.parentPostId),
      createdAt: now,
      updatedAt: now
    });

    const createdPost = await this.postRepository.create(post);

    // Если это репост, увеличиваем счетчик репостов у оригинального поста
    if (postData.parentPostId) {
      await this.postRepository.incrementReposts(postData.parentPostId);
    }

    return createdPost;
  }

  async getPostById(postId, userId = null) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Добавляем информацию о том, лайкнул ли текущий пользователь пост
    if (userId) {
      const userLike = await this.likeRepository.findUserLikeForPost(userId, postId);
      post.isLikedByUser = Boolean(userLike);
    }

    return post;
  }

  async updatePost(postId, userId, updateData) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    if (!post.canEdit(userId)) {
      throw new Error('You can only edit your own posts');
    }

    // Валидируем новый контент
    if (updateData.content !== undefined) {
      if (!updateData.content || updateData.content.trim().length === 0) {
        throw new Error('Post content cannot be empty');
      }

      if (updateData.content.length > 2000) {
        throw new Error('Post content is too long (max 2000 characters)');
      }

      updateData.content = updateData.content.trim();
    }

    updateData.updatedAt = new Date();
    return await this.postRepository.update(postId, updateData);
  }

  async deletePost(postId, userId, userRole) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    if (!post.canDelete(userId, userRole)) {
      throw new Error('You can only delete your own posts');
    }

    // Удаляем связанные данные
    await this.attachmentRepository.deleteByPostId(postId);
    
    // Если это репост, уменьшаем счетчик у оригинального поста
    if (post.isRepost && post.parentPostId) {
      await this.postRepository.decrementReposts(post.parentPostId);
    }

    return await this.postRepository.delete(postId);
  }

  async getUserPosts(userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const posts = await this.postRepository.findByUserId(userId, {
      limit,
      offset,
      orderBy: 'createdAt',
      order: 'DESC'
    });

    const total = await this.postRepository.count({ userId });

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getFeed(options = {}) {
    const { page = 1, limit = 20, userId = null } = options;
    const offset = (page - 1) * limit;

    const posts = await this.postRepository.getFeed({
      limit,
      offset,
      userId
    });

    // Добавляем информацию о лайках для текущего пользователя
    if (userId) {
      for (const post of posts) {
        const userLike = await this.likeRepository.findUserLikeForPost(userId, post.id);
        post.isLikedByUser = Boolean(userLike);
      }
    }

    return {
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    };
  }

  async likePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const user = await this.userRepository.findById(userId);
    if (!user || !user.canAccess()) {
      throw new Error('User cannot perform this action');
    }

    // Проверяем, не лайкнул ли уже пользователь этот пост
    const existingLike = await this.likeRepository.findUserLikeForPost(userId, postId);
    if (existingLike) {
      throw new Error('Post already liked');
    }

    // Создаем лайк
    const like = {
      userId,
      postId,
      createdAt: new Date()
    };

    await this.likeRepository.create(like);
    await this.postRepository.incrementLikes(postId);

    return { success: true, message: 'Post liked successfully' };
  }

  async unlikePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const existingLike = await this.likeRepository.findUserLikeForPost(userId, postId);
    if (!existingLike) {
      throw new Error('Post not liked');
    }

    await this.likeRepository.deleteByUserAndPost(userId, postId);
    await this.postRepository.decrementLikes(postId);

    return { success: true, message: 'Post unliked successfully' };
  }

  async repost(originalPostId, userId, content = '') {
    const originalPost = await this.postRepository.findById(originalPostId);
    if (!originalPost) {
      throw new Error('Original post not found');
    }

    const user = await this.userRepository.findById(userId);
    if (!user || !user.canAccess()) {
      throw new Error('User cannot perform this action');
    }

    // Проверяем, не репостнул ли уже пользователь этот пост
    const existingReposts = await this.postRepository.findReposts(originalPostId);
    const userRepost = existingReposts.find(repost => repost.userId === userId);
    if (userRepost) {
      throw new Error('Post already reposted');
    }

    const repostData = {
      content: content.trim(),
      parentPostId: originalPostId
    };

    return await this.createPost(userId, repostData);
  }

  async getPostLikes(postId, options = {}) {
    const { page = 1, limit = 50 } = options;
    const offset = (page - 1) * limit;

    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const likes = await this.likeRepository.findByPostId(postId, { limit, offset });
    const total = await this.likeRepository.countByPost(postId);

    return {
      likes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getPostReposts(postId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const reposts = await this.postRepository.findReposts(postId, { limit, offset });

    return {
      reposts,
      pagination: {
        page,
        limit,
        hasMore: reposts.length === limit
      }
    };
  }

  async searchPosts(query, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    if (!query || query.trim().length < 2) {
      throw new Error('Search query must be at least 2 characters long');
    }

    const posts = await this.postRepository.search(query.trim(), { limit, offset });

    return {
      posts,
      query: query.trim(),
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    };
  }

  async getPostStats(postId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const likesCount = await this.likeRepository.countByPost(postId);
    const commentsCount = await this.commentRepository.count({ postId });
    const repostsCount = (await this.postRepository.findReposts(postId)).length;

    return {
      postId,
      likes: likesCount,
      comments: commentsCount,
      reposts: repostsCount
    };
  }
}

module.exports = { PostService };
