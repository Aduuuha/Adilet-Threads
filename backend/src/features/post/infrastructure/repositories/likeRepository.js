const { ILikeRepository } = require('../../domain/repositories/ILikeRepository');
const { Like } = require('../../domain/entities/Like');

class LikeRepository extends ILikeRepository {
  static dependencies = ['Database'];
  
  constructor(database) {
    super();
    this.db = database;
  }

  async create(like) {
    const sql = `
      INSERT INTO likes (userId, postId, commentId, createdAt)
      VALUES (?, ?, ?, ?)
    `;
    
    const params = [
      like.userId,
      like.postId,
      like.commentId,
      like.createdAt.toISOString()
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = 'SELECT * FROM likes WHERE id = ?';
    const row = await this.db.get(sql, [id]);
    return row ? this.mapRowToLike(row) : null;
  }

  async findByUserId(userId, options = {}) {
    const { limit = 50, offset = 0, type = null } = options;
    
    let sql = `
      SELECT l.*, u.firstName, u.lastName
      FROM likes l
      LEFT JOIN users u ON l.userId = u.id
      WHERE l.userId = ?
    `;
    const params = [userId];

    if (type === 'post') {
      sql += ' AND l.postId IS NOT NULL';
    } else if (type === 'comment') {
      sql += ' AND l.commentId IS NOT NULL';
    }

    sql += ' ORDER BY l.createdAt DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const rows = await this.db.all(sql, params);
    return rows.map(row => this.mapRowToLike(row));
  }

  async findByPostId(postId, options = {}) {
    const { limit = 50, offset = 0 } = options;
    
    const sql = `
      SELECT l.*, u.firstName, u.lastName
      FROM likes l
      LEFT JOIN users u ON l.userId = u.id
      WHERE l.postId = ?
      ORDER BY l.createdAt DESC
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [postId, limit, offset]);
    return rows.map(row => this.mapRowToLike(row));
  }

  async findByCommentId(commentId, options = {}) {
    const { limit = 50, offset = 0 } = options;
    
    const sql = `
      SELECT l.*, u.firstName, u.lastName
      FROM likes l
      LEFT JOIN users u ON l.userId = u.id
      WHERE l.commentId = ?
      ORDER BY l.createdAt DESC
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [commentId, limit, offset]);
    return rows.map(row => this.mapRowToLike(row));
  }

  async findUserLikeForPost(userId, postId) {
    const sql = 'SELECT * FROM likes WHERE userId = ? AND postId = ?';
    const row = await this.db.get(sql, [userId, postId]);
    return row ? this.mapRowToLike(row) : null;
  }

  async findUserLikeForComment(userId, commentId) {
    const sql = 'SELECT * FROM likes WHERE userId = ? AND commentId = ?';
    const row = await this.db.get(sql, [userId, commentId]);
    return row ? this.mapRowToLike(row) : null;
  }

  async delete(id) {
    const sql = 'DELETE FROM likes WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async deleteByUserAndPost(userId, postId) {
    const sql = 'DELETE FROM likes WHERE userId = ? AND postId = ?';
    const result = await this.db.run(sql, [userId, postId]);
    return result.changes > 0;
  }

  async deleteByUserAndComment(userId, commentId) {
    const sql = 'DELETE FROM likes WHERE userId = ? AND commentId = ?';
    const result = await this.db.run(sql, [userId, commentId]);
    return result.changes > 0;
  }

  async count(filters = {}) {
    const { userId = null, postId = null, commentId = null } = filters;
    
    let sql = 'SELECT COUNT(*) as count FROM likes WHERE 1=1';
    const params = [];

    if (userId) {
      sql += ' AND userId = ?';
      params.push(userId);
    }

    if (postId) {
      sql += ' AND postId = ?';
      params.push(postId);
    }

    if (commentId) {
      sql += ' AND commentId = ?';
      params.push(commentId);
    }

    const result = await this.db.get(sql, params);
    return result.count;
  }

  async countByPost(postId) {
    const sql = 'SELECT COUNT(*) as count FROM likes WHERE postId = ?';
    const result = await this.db.get(sql, [postId]);
    return result.count;
  }

  async countByComment(commentId) {
    const sql = 'SELECT COUNT(*) as count FROM likes WHERE commentId = ?';
    const result = await this.db.get(sql, [commentId]);
    return result.count;
  }

  mapRowToLike(row) {
    const like = new Like({
      id: row.id,
      userId: row.userId,
      postId: row.postId,
      commentId: row.commentId,
      createdAt: new Date(row.createdAt)
    });

    // Добавляем информацию о пользователе если есть
    if (row.firstName) {
      like.user = {
        firstName: row.firstName,
        lastName: row.lastName
      };
    }

    return like;
  }
}

function createLikeRepository(database) {
  return new LikeRepository(database);
}

module.exports = { LikeRepository, createLikeRepository };
