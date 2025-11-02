class Post {
  constructor({
    id,
    userId,
    content,
    attachments = [],
    parentPostId = null, // для репостов
    isRepost = false,
    likesCount = 0,
    repostsCount = 0,
    commentsCount = 0,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.content = content;
    this.attachments = attachments;
    this.parentPostId = parentPostId;
    this.isRepost = isRepost;
    this.likesCount = likesCount;
    this.repostsCount = repostsCount;
    this.commentsCount = commentsCount;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  // Проверяет, является ли пост репостом
  isRepostType() {
    return this.isRepost && this.parentPostId;
  }

  // Обновляет контент поста
  updateContent(newContent) {
    this.content = newContent;
    this.updatedAt = new Date();
  }

  // Добавляет вложение
  addAttachment(attachment) {
    this.attachments.push(attachment);
    this.updatedAt = new Date();
  }

  // Удаляет вложение
  removeAttachment(attachmentId) {
    this.attachments = this.attachments.filter(att => att.id !== attachmentId);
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

  // Увеличивает счетчик репостов
  incrementReposts() {
    this.repostsCount++;
    this.updatedAt = new Date();
  }

  // Уменьшает счетчик репостов
  decrementReposts() {
    if (this.repostsCount > 0) {
      this.repostsCount--;
      this.updatedAt = new Date();
    }
  }

  // Увеличивает счетчик комментариев
  incrementComments() {
    this.commentsCount++;
    this.updatedAt = new Date();
  }

  // Уменьшает счетчик комментариев
  decrementComments() {
    if (this.commentsCount > 0) {
      this.commentsCount--;
      this.updatedAt = new Date();
    }
  }

  // Проверяет, может ли пользователь редактировать пост
  canEdit(userId) {
    return this.userId === userId;
  }

  // Проверяет, может ли пользователь удалить пост
  canDelete(userId, userRole) {
    return this.userId === userId || userRole === 'admin';
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      content: this.content,
      attachments: this.attachments,
      parentPostId: this.parentPostId,
      isRepost: this.isRepost,
      likesCount: this.likesCount,
      repostsCount: this.repostsCount,
      commentsCount: this.commentsCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Post };
