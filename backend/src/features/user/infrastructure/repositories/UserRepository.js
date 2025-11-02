const { IUserRepository } = require('../../domain/repositories/IUserRepository');
const { User } = require('../../domain/entities/User');

class UserRepository extends IUserRepository {
  static dependencies = ['Database'];
  
  constructor(database) {
    super();
    this.db = database;
  }

  async create(user) {
    const sql = `
      INSERT INTO users (email, password, firstName, lastName, role, apiKey, isBlocked, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      user.email,
      user.password,
      user.firstName,
      user.lastName,
      user.role,
      user.apiKey,
      user.isBlocked ? 1 : 0,
      user.createdAt.toISOString(),
      user.updatedAt.toISOString()
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = 'SELECT * FROM users WHERE id = ?';
    const row = await this.db.get(sql, [id]);
    return row ? this.mapRowToUser(row) : null;
  }

  async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const row = await this.db.get(sql, [email]);
    return row ? this.mapRowToUser(row) : null;
  }

  async findByApiKey(apiKey) {
    const sql = 'SELECT * FROM users WHERE apiKey = ?';
    const row = await this.db.get(sql, [apiKey]);
    return row ? this.mapRowToUser(row) : null;
  }

  async update(id, userData) {
    const fields = [];
    const params = [];

    Object.keys(userData).forEach(key => {
      if (userData[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (key === 'isBlocked') {
          params.push(userData[key] ? 1 : 0);
        } else if (userData[key] instanceof Date) {
          params.push(userData[key].toISOString());
        } else {
          params.push(userData[key]);
        }
      }
    });

    if (fields.length === 0) return null;

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await this.db.run(sql, params);
    return await this.findById(id);
  }

  async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async findAll(options = {}) {
    const { limit = 50, offset = 0, search = '', role = null, isBlocked = null, orderBy = 'createdAt', order = 'DESC' } = options;
    
    let sql = 'SELECT * FROM users WHERE 1=1';
    const params = [];

    // Add search filter
    if (search) {
      sql += ' AND (email LIKE ? OR firstName LIKE ? OR lastName LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Add role filter
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }

    // Add blocked filter
    if (isBlocked !== null) {
      sql += ' AND isBlocked = ?';
      params.push(isBlocked ? 1 : 0);
    }

    // Add ordering
    sql += ` ORDER BY ${orderBy} ${order}`;

    // Add pagination
    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);
    return rows.map(row => this.mapRowToUser(row));
  }

  async count(filters = {}) {
    const { search = '', role = null, isBlocked = null } = filters;
    
    let sql = 'SELECT COUNT(*) as count FROM users WHERE 1=1';
    const params = [];

    // Add search filter
    if (search) {
      sql += ' AND (email LIKE ? OR firstName LIKE ? OR lastName LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Add role filter
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }

    // Add blocked filter
    if (isBlocked !== null) {
      sql += ' AND isBlocked = ?';
      params.push(isBlocked ? 1 : 0);
    }

    const result = await this.db.get(sql, params);
    return result.count;
  }

  async block(id) {
    return await this.update(id, { 
      isBlocked: true,
      updatedAt: new Date()
    });
  }

  async unblock(id) {
    return await this.update(id, { 
      isBlocked: false,
      updatedAt: new Date()
    });
  }

  mapRowToUser(row) {
    return new User({
      id: row.id,
      email: row.email,
      password: row.password,
      firstName: row.firstName,
      lastName: row.lastName,
      role: row.role,
      apiKey: row.apiKey,
      isBlocked: Boolean(row.isBlocked),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }
}

function createUserRepository(database) {
  return new UserRepository(database);
}

module.exports = { UserRepository, createUserRepository };

