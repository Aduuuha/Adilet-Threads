const { Comment } = require('../../domain/entities/Comment');
const { inject } = require('@container/inject');

class CommentService {
  commentRepository = inject('CommentRepository');
  postRepository    = inject('PostRepository');
  userRepository    = inject('UserRepository');
  likeRepository    = inject('LikeRepository');

  constructor() {}

  async createComment(userId, commentData) {
    // Проверяем существование пользователя
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.canAccess()) {
      throw new Error('User is blocked and cannot create comments');
    }

    // Проверяем существование поста
    const post = await this.postRepository.findById(commentData.postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Если это ответ на комментарий, проверяем существование родительского комментария
    if (commentData.parentCommentId) {
      const parentComment = await this.commentRepository.findById(commentData.parentCommentId);
      if (!parentComment) {
        throw new Error('Parent comment not found');
      }

      // Проверяем, что родительский комментарий принадлежит тому же посту
      if (parentComment.postId !== commentData.postId) {
        throw new Error('Parent comment does not belong to the same post');
      }
    }

    // Валидируем контент
    if (!commentData.content || commentData.content.trim().length === 0) {
      throw new Error('Comment content cannot be empty');
    }

    if (commentData.content.length > 1000) {
      throw new Error('Comment content is too long (max 1000 characters)');
    }

    const now = new Date();
    const comment = new Comment({
      postId: commentData.postId,
      userId,
      content: commentData.content.trim(),
      parentCommentId: commentData.parentCommentId || null,
      createdAt: now,
      updatedAt: now
    });

    const createdComment = await this.commentRepository.create(comment);

    // Увеличиваем счетчик комментариев у поста
    await this.postRepository.incrementComments(commentData.postId);

    // Если это ответ на комментарий, увеличиваем счетчик ответов у родительского комментария
    if (commentData.parentCommentId) {
      await this.commentRepository.incrementReplies(commentData.parentCommentId);
    }

    return createdComment;
  }

  async getCommentById(commentId, userId = null) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    // Добавляем информацию о том, лайкнул ли текущий пользователь комментарий
    if (userId) {
      const userLike = await this.likeRepository.findUserLikeForComment(userId, commentId);
      comment.isLikedByUser = Boolean(userLike);
    }

    return comment;
  }

  async updateComment(commentId, userId, updateData) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (!comment.canEdit(userId)) {
      throw new Error('You can only edit your own comments');
    }

    // Валидируем новый контент
    if (updateData.content !== undefined) {
      if (!updateData.content || updateData.content.trim().length === 0) {
        throw new Error('Comment content cannot be empty');
      }

      if (updateData.content.length > 1000) {
        throw new Error('Comment content is too long (max 1000 characters)');
      }

      updateData.content = updateData.content.trim();
    }

    updateData.updatedAt = new Date();
    return await this.commentRepository.update(commentId, updateData);
  }

  async deleteComment(commentId, userId, userRole) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (!comment.canDelete(userId, userRole)) {
      throw new Error('You can only delete your own comments');
    }

    // Уменьшаем счетчик комментариев у поста
    await this.postRepository.decrementComments(comment.postId);

    // Если это ответ на комментарий, уменьшаем счетчик ответов у родительского комментария
    if (comment.parentCommentId) {
      await this.commentRepository.decrementReplies(comment.parentCommentId);
    }

    return await this.commentRepository.delete(commentId);
  }

  async getPostComments(postId, options = {}) {
    const { page = 1, limit = 50, userId = null } = options;
    const offset = (page - 1) * limit;

    // Проверяем существование поста
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const comments = await this.commentRepository.findByPostId(postId, {
      limit,
      offset,
      orderBy: 'createdAt',
      order: 'ASC'
    });

    // Добавляем информацию о лайках для текущего пользователя
    if (userId) {
      for (const comment of comments) {
        const userLike = await this.likeRepository.findUserLikeForComment(userId, comment.id);
        comment.isLikedByUser = Boolean(userLike);
      }
    }

    const total = await this.commentRepository.count({ postId, parentCommentId: 'null' });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getCommentReplies(commentId, options = {}) {
    const { page = 1, limit = 20, userId = null } = options;
    const offset = (page - 1) * limit;

    // Проверяем существование комментария
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    const replies = await this.commentRepository.findReplies(commentId, {
      limit,
      offset,
      orderBy: 'createdAt',
      order: 'ASC'
    });

    // Добавляем информацию о лайках для текущего пользователя
    if (userId) {
      for (const reply of replies) {
        const userLike = await this.likeRepository.findUserLikeForComment(userId, reply.id);
        reply.isLikedByUser = Boolean(userLike);
      }
    }

    return {
      replies,
      pagination: {
        page,
        limit,
        hasMore: replies.length === limit
      }
    };
  }

  async getCommentTree(postId, options = {}) {
    // Проверяем существование поста
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const commentTree = await this.commentRepository.getCommentTree(postId, options);

    return {
      postId,
      comments: commentTree
    };
  }

  async likeComment(commentId, userId) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    const user = await this.userRepository.findById(userId);
    if (!user || !user.canAccess()) {
      throw new Error('User cannot perform this action');
    }

    // Проверяем, не лайкнул ли уже пользователь этот комментарий
    const existingLike = await this.likeRepository.findUserLikeForComment(userId, commentId);
    if (existingLike) {
      throw new Error('Comment already liked');
    }

    // Создаем лайк
    const like = {
      userId,
      commentId,
      createdAt: new Date()
    };

    await this.likeRepository.create(like);
    await this.commentRepository.incrementLikes(commentId);

    return { success: true, message: 'Comment liked successfully' };
  }

  async unlikeComment(commentId, userId) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    const existingLike = await this.likeRepository.findUserLikeForComment(userId, commentId);
    if (!existingLike) {
      throw new Error('Comment not liked');
    }

    await this.likeRepository.deleteByUserAndComment(userId, commentId);
    await this.commentRepository.decrementLikes(commentId);

    return { success: true, message: 'Comment unliked successfully' };
  }

  async getUserComments(userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const comments = await this.commentRepository.findByUserId(userId, {
      limit,
      offset,
      orderBy: 'createdAt',
      order: 'DESC'
    });

    const total = await this.commentRepository.count({ userId });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getCommentLikes(commentId, options = {}) {
    const { page = 1, limit = 50 } = options;
    const offset = (page - 1) * limit;

    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    const likes = await this.likeRepository.findByCommentId(commentId, { limit, offset });
    const total = await this.likeRepository.countByComment(commentId);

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

  async getCommentStats(commentId) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    const likesCount = await this.likeRepository.countByComment(commentId);
    const repliesCount = await this.commentRepository.count({ parentCommentId: commentId });

    return {
      commentId,
      likes: likesCount,
      replies: repliesCount
    };
  }
}

module.exports = { CommentService };
