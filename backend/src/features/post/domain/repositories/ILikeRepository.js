/**
 * Interface for Like Repository (Port)
 */
class ILikeRepository {
  async create(likeData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findByUserId(userId, options = {}) {
    throw new Error('Method not implemented');
  }

  async findByPostId(postId, options = {}) {
    throw new Error('Method not implemented');
  }

  async findByCommentId(commentId, options = {}) {
    throw new Error('Method not implemented');
  }

  async findUserLikeForPost(userId, postId) {
    throw new Error('Method not implemented');
  }

  async findUserLikeForComment(userId, commentId) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async deleteByUserAndPost(userId, postId) {
    throw new Error('Method not implemented');
  }

  async deleteByUserAndComment(userId, commentId) {
    throw new Error('Method not implemented');
  }

  async count(filters = {}) {
    throw new Error('Method not implemented');
  }

  async countByPost(postId) {
    throw new Error('Method not implemented');
  }

  async countByComment(commentId) {
    throw new Error('Method not implemented');
  }
}

module.exports = { ILikeRepository };
