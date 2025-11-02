class Like {
  constructor({
    id,
    userId,
    postId = null,
    commentId = null,
    createdAt
  }) {
    this.id = id;
    this.userId = userId;
    this.postId = postId;
    this.commentId = commentId;
    this.createdAt = createdAt;
    
    // Валидация: лайк должен быть либо к посту, либо к комментарию
    if (!this.postId && !this.commentId) {
      throw new Error('Like must be associated with either a post or a comment');
    }
    
    if (this.postId && this.commentId) {
      throw new Error('Like cannot be associated with both post and comment');
    }
  }

  // Проверяет, является ли лайк к посту
  isPostLike() {
    return this.postId !== null;
  }

  // Проверяет, является ли лайк к комментарию
  isCommentLike() {
    return this.commentId !== null;
  }

  // Получает ID целевого объекта (поста или комментария)
  getTargetId() {
    return this.postId || this.commentId;
  }

  // Получает тип целевого объекта
  getTargetType() {
    return this.postId ? 'post' : 'comment';
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      postId: this.postId,
      commentId: this.commentId,
      createdAt: this.createdAt
    };
  }
}

module.exports = { Like };
