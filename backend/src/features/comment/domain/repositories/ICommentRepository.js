/**
 * Interface for Comment Repository (Port)
 */
class ICommentRepository {
  async create(commentData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findByPostId(postId, options = {}) {
    throw new Error('Method not implemented');
  }

  async findByUserId(userId, options = {}) {
    throw new Error('Method not implemented');
  }

  async findReplies(parentCommentId, options = {}) {
    throw new Error('Method not implemented');
  }

  async update(id, commentData) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async count(filters = {}) {
    throw new Error('Method not implemented');
  }

  async incrementLikes(id) {
    throw new Error('Method not implemented');
  }

  async decrementLikes(id) {
    throw new Error('Method not implemented');
  }

  async incrementReplies(id) {
    throw new Error('Method not implemented');
  }

  async decrementReplies(id) {
    throw new Error('Method not implemented');
  }

  async getCommentTree(postId, options = {}) {
    throw new Error('Method not implemented');
  }
}

module.exports = { ICommentRepository };
