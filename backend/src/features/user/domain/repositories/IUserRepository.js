/**
 * Interface for User Repository (Port)
 */
class IUserRepository {
  async create(userData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findByEmail(email) {
    throw new Error('Method not implemented');
  }

  async findByApiKey(apiKey) {
    throw new Error('Method not implemented');
  }

  async update(id, userData) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async findAll(options = {}) {
    throw new Error('Method not implemented');
  }

  async count(filters = {}) {
    throw new Error('Method not implemented');
  }

  async block(id) {
    throw new Error('Method not implemented');
  }

  async unblock(id) {
    throw new Error('Method not implemented');
  }
}

module.exports = { IUserRepository };

