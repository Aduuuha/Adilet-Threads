/**
 * Interface for Session Repository (Port)
 */
class ISessionRepository {
  async create(sessionData) {
    throw new Error('Method not implemented');
  }

  async findById(id) {
    throw new Error('Method not implemented');
  }

  async findBySessionId(sessionId) {
    throw new Error('Method not implemented');
  }

  async findByUserId(userId) {
    throw new Error('Method not implemented');
  }

  async update(id, sessionData) {
    throw new Error('Method not implemented');
  }

  async delete(id) {
    throw new Error('Method not implemented');
  }

  async deleteByUserId(userId) {
    throw new Error('Method not implemented');
  }

  async findActiveSessions() {
    throw new Error('Method not implemented');
  }

  async findExpiredSessions() {
    throw new Error('Method not implemented');
  }

  async cleanup() {
    throw new Error('Method not implemented');
  }

  async getSessionStats() {
    throw new Error('Method not implemented');
  }

  async getCountryStats() {
    throw new Error('Method not implemented');
  }

  async getDeviceStats() {
    throw new Error('Method not implemented');
  }
}

module.exports = { ISessionRepository };
