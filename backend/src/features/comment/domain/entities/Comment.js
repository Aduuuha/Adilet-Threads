class Comment {
  constructor({
    id,
    postId,
    userId,
    content,
    parentCommentId = null, // для ответов на комментарии
    likesCount = 0,
    repliesCount = 0,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.postId = postId;
    this.userId = userId;
    this.content = content;
    this.parentCommentId = parentCommentId;
    this.likesCount = likesCount;
    this.repliesCount = repliesCount;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  // Проверяет, является ли комментарий ответом на другой комментарий
  isReply() {
    return this.parentCommentId !== null;
  }

  // Обновляет контент комментария
  updateContent(newContent) {
    this.content = newContent;
    this.updatedAt = new Date();
  }

  // Увеличивает счетчик лайков
  incrementLikes() {
    this.likesCount++;
    this.updatedAt = new Date();
  }

  // Уменьшает счетчик лайков
  decrementLikes() {
    if (this.likesCount > 0) {
      this.likesCount--;
      this.updatedAt = new Date();
    }
  }

  // Увеличивает счетчик ответов
  incrementReplies() {
    this.repliesCount++;
    this.updatedAt = new Date();
  }

  // Уменьшает счетчик ответов
  decrementReplies() {
    if (this.repliesCount > 0) {
      this.repliesCount--;
      this.updatedAt = new Date();
    }
  }

  // Проверяет, может ли пользователь редактировать комментарий
  canEdit(userId) {
    return this.userId === userId;
  }

  // Проверяет, может ли пользователь удалить комментарий
  canDelete(userId, userRole) {
    return this.userId === userId || userRole === 'admin';
  }

  toJSON() {
    return {
      id: this.id,
      postId: this.postId,
      userId: this.userId,
      content: this.content,
      parentCommentId: this.parentCommentId,
      likesCount: this.likesCount,
      repliesCount: this.repliesCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Comment };
