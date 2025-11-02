/**
 * Interface for Attachment Repository (Port)
 */
class IAttachmentRepository {
  async create(attachmentData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findByPostId(postId) {
    throw new Error('Method not implemented');
  }

  async update(id, attachmentData) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async deleteByPostId(postId) {
    throw new Error('Method not implemented');
  }

  async findAll(options = {}) {
    throw new Error('Method not implemented');
  }

  async count(filters = {}) {
    throw new Error('Method not implemented');
  }

  async findByType(type, options = {}) {
    throw new Error('Method not implemented');
  }

  async getTotalSize(filters = {}) {
    throw new Error('Method not implemented');
  }
}

module.exports = { IAttachmentRepository };
