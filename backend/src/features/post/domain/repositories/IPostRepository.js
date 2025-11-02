/**
 * Interface for Post Repository (Port)
 */
class IPostRepository {
  async create(postData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findByUserId(userId, options = {}) {
    throw new Error('Method not implemented');
  }

  async update(id, postData) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async findAll(options = {}) {
    throw new Error('Method not implemented');
  }

  async getFeed(options = {}) {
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

  async incrementReposts(id) {
    throw new Error('Method not implemented');
  }

  async decrementReposts(id) {
    throw new Error('Method not implemented');
  }

  async incrementComments(id) {
    throw new Error('Method not implemented');
  }

  async decrementComments(id) {
    throw new Error('Method not implemented');
  }

  async findReposts(originalPostId, options = {}) {
    throw new Error('Method not implemented');
  }

  async search(query, options = {}) {
    throw new Error('Method not implemented');
  }
}

module.exports = { IPostRepository };
