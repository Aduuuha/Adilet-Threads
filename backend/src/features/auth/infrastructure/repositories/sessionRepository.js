const { ISessionRepository } = require('../../domain/repositories/ISessionRepository');
const { Session } = require('../../domain/entities/Session');

const { inject } = require('@container/inject');

class SessionRepository extends ISessionRepository {
  db = inject('Database');

  constructor() {
    super();
  }

  async create(session) {
    const sql = `
      INSERT INTO sessions (userId, sessionId, userAgent, ipAddress, country, device, browser, os, loginTime, lastActivity, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      session.userId,
      session.sessionId,
      session.userAgent,
      session.ipAddress,
      session.country,
      session.device,
      session.browser,
      session.os,
      session.loginTime.toISOString(),
      session.lastActivity.toISOString(),
      session.isActive ? 1 : 0
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = 'SELECT * FROM sessions WHERE id = ?';
    const row = await this.db.get(sql, [id]);
    return row ? this.mapRowToSession(row) : null;
  }

  async findBySessionId(sessionId) {
    const sql = 'SELECT * FROM sessions WHERE sessionId = ?';
    const row = await this.db.get(sql, [sessionId]);
    return row ? this.mapRowToSession(row) : null;
  }

  async findByUserId(userId) {
    const sql = 'SELECT * FROM sessions WHERE userId = ? ORDER BY lastActivity DESC';
    const rows = await this.db.all(sql, [userId]);
    return rows.map(row => this.mapRowToSession(row));
  }

  async update(id, sessionData) {
    const fields = [];
    const params = [];

    Object.keys(sessionData).forEach(key => {
      if (sessionData[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (key === 'isActive') {
          params.push(sessionData[key] ? 1 : 0);
        } else if (sessionData[key] instanceof Date) {
          params.push(sessionData[key].toISOString());
        } else {
          params.push(sessionData[key]);
        }
      }
    });

    if (fields.length === 0) return null;

    const sql = `UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await this.db.run(sql, params);
    return await this.findById(id);
  }

  async delete(id) {
    const sql = 'DELETE FROM sessions WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async deleteByUserId(userId) {
    const sql = 'DELETE FROM sessions WHERE userId = ?';
    const result = await this.db.run(sql, [userId]);
    return result.changes;
  }

  async findActiveSessions() {
    const sql = 'SELECT * FROM sessions WHERE isActive = 1 ORDER BY lastActivity DESC';
    const rows = await this.db.all(sql);
    return rows.map(row => this.mapRowToSession(row));
  }

  async findExpiredSessions() {
    // Find sessions inactive for more than 24 hours
    const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const sql = 'SELECT * FROM sessions WHERE lastActivity < ? OR isActive = 0';
    const rows = await this.db.all(sql, [expiredThreshold]);
    return rows.map(row => this.mapRowToSession(row));
  }

  async cleanup() {
    // Delete sessions inactive for more than 7 days
    const cleanupThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const sql = 'DELETE FROM sessions WHERE lastActivity < ? OR isActive = 0';
    const result = await this.db.run(sql, [cleanupThreshold]);
    return result.changes;
  }

  async getSessionStats() {
    const totalSql = 'SELECT COUNT(*) as total FROM sessions';
    const activeSql = 'SELECT COUNT(*) as active FROM sessions WHERE isActive = 1';
    
    // Sessions in last 24 hours
    const last24hThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const recent24hSql = 'SELECT COUNT(*) as recent FROM sessions WHERE loginTime > ?';
    
    // Sessions in last 7 days
    const last7dThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const recent7dSql = 'SELECT COUNT(*) as recent FROM sessions WHERE loginTime > ?';

    const [total, active, recent24h, recent7d] = await Promise.all([
      this.db.get(totalSql),
      this.db.get(activeSql),
      this.db.get(recent24hSql, [last24hThreshold]),
      this.db.get(recent7dSql, [last7dThreshold])
    ]);

    return {
      total: total.total,
      active: active.active,
      last24Hours: recent24h.recent,
      last7Days: recent7d.recent
    };
  }

  async getCountryStats() {
    const sql = `
      SELECT country, COUNT(*) as count 
      FROM sessions 
      WHERE isActive = 1 
      GROUP BY country 
      ORDER BY count DESC 
      LIMIT 10
    `;
    
    const rows = await this.db.all(sql);
    return rows.map(row => ({
      country: row.country,
      count: row.count
    }));
  }

  async getDeviceStats() {
    const sql = `
      SELECT device, COUNT(*) as count 
      FROM sessions 
      WHERE isActive = 1 
      GROUP BY device 
      ORDER BY count DESC
    `;
    
    const rows = await this.db.all(sql);
    return rows.map(row => ({
      device: row.device,
      count: row.count
    }));
  }

  async findAll(options = {}) {
    const { limit = 50, offset = 0, userId = null, orderBy = 'loginTime', order = 'DESC' } = options;
    
    let sql = 'SELECT * FROM sessions WHERE 1=1';
    const params = [];

    // Add user filter
    if (userId) {
      sql += ' AND userId = ?';
      params.push(userId);
    }

    // Add ordering
    sql += ` ORDER BY ${orderBy} ${order}`;

    // Add pagination
    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);
    return rows.map(row => this.mapRowToSession(row));
  }

  mapRowToSession(row) {
    return new Session({
      id: row.id,
      userId: row.userId,
      sessionId: row.sessionId,
      userAgent: row.userAgent,
      ipAddress: row.ipAddress,
      country: row.country,
      device: row.device,
      browser: row.browser,
      os: row.os,
      loginTime: new Date(row.loginTime),
      lastActivity: new Date(row.lastActivity),
      isActive: Boolean(row.isActive)
    });
  }
}

function createSessionRepository(database) {
  return new SessionRepository(database);
}

module.exports = { SessionRepository, createSessionRepository };
