const { ICommentRepository } = require('../../domain/repositories/ICommentRepository');
const { Comment } = require('../../domain/entities/Comment');

class CommentRepository extends ICommentRepository {
  static dependencies = ['Database'];
  
  constructor(database) {
    super();
    this.db = database;
  }

  async create(comment) {
    const sql = `
      INSERT INTO comments (postId, userId, content, parentCommentId, likesCount, repliesCount, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      comment.postId,
      comment.userId,
      comment.content,
      comment.parentCommentId,
      comment.likesCount,
      comment.repliesCount,
      comment.createdAt.toISOString(),
      comment.updatedAt.toISOString()
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = `
      SELECT c.*, u.firstName, u.lastName, u.email
      FROM comments c
      LEFT JOIN users u ON c.userId = u.id
      WHERE c.id = ?
    `;
    const row = await this.db.get(sql, [id]);
    return row ? this.mapRowToComment(row) : null;
  }

  async findByPostId(postId, options = {}) {
    const { limit = 50, offset = 0, orderBy = 'createdAt', order = 'ASC' } = options;
    
    const sql = `
      SELECT c.*, u.firstName, u.lastName, u.email
      FROM comments c
      LEFT JOIN users u ON c.userId = u.id
      WHERE c.postId = ? AND c.parentCommentId IS NULL
      ORDER BY ${orderBy} ${order}
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [postId, limit, offset]);
    return rows.map(row => this.mapRowToComment(row));
  }

  async findByUserId(userId, options = {}) {
    const { limit = 20, offset = 0, orderBy = 'createdAt', order = 'DESC' } = options;
    
    const sql = `
      SELECT c.*, u.firstName, u.lastName, u.email
      FROM comments c
      LEFT JOIN users u ON c.userId = u.id
      WHERE c.userId = ?
      ORDER BY ${orderBy} ${order}
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [userId, limit, offset]);
    return rows.map(row => this.mapRowToComment(row));
  }

  async findReplies(parentCommentId, options = {}) {
    const { limit = 20, offset = 0, orderBy = 'createdAt', order = 'ASC' } = options;
    
    const sql = `
      SELECT c.*, u.firstName, u.lastName, u.email
      FROM comments c
      LEFT JOIN users u ON c.userId = u.id
      WHERE c.parentCommentId = ?
      ORDER BY ${orderBy} ${order}
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [parentCommentId, limit, offset]);
    return rows.map(row => this.mapRowToComment(row));
  }

  async update(id, commentData) {
    const fields = [];
    const params = [];

    Object.keys(commentData).forEach(key => {
      if (commentData[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (commentData[key] instanceof Date) {
          params.push(commentData[key].toISOString());
        } else {
          params.push(commentData[key]);
        }
      }
    });

    if (fields.length === 0) return null;

    const sql = `UPDATE comments SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await this.db.run(sql, params);
    return await this.findById(id);
  }

  async delete(id) {
    const sql = 'DELETE FROM comments WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async count(filters = {}) {
    const { postId = null, userId = null, parentCommentId = null } = filters;
    
    let sql = 'SELECT COUNT(*) as count FROM comments WHERE 1=1';
    const params = [];

    if (postId) {
      sql += ' AND postId = ?';
      params.push(postId);
    }

    if (userId) {
      sql += ' AND userId = ?';
      params.push(userId);
    }

    if (parentCommentId !== null) {
      if (parentCommentId === 'null') {
        sql += ' AND parentCommentId IS NULL';
      } else {
        sql += ' AND parentCommentId = ?';
        params.push(parentCommentId);
      }
    }

    const result = await this.db.get(sql, params);
    return result.count;
  }

  async incrementLikes(id) {
    const sql = 'UPDATE comments SET likesCount = likesCount + 1, updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async decrementLikes(id) {
    const sql = 'UPDATE comments SET likesCount = MAX(0, likesCount - 1), updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async incrementReplies(id) {
    const sql = 'UPDATE comments SET repliesCount = repliesCount + 1, updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async decrementReplies(id) {
    const sql = 'UPDATE comments SET repliesCount = MAX(0, repliesCount - 1), updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async getCommentTree(postId, options = {}) {
    const { limit = 100 } = options;
    
    // Получаем все комментарии для поста
    const sql = `
      SELECT c.*, u.firstName, u.lastName, u.email
      FROM comments c
      LEFT JOIN users u ON c.userId = u.id
      WHERE c.postId = ?
      ORDER BY c.createdAt ASC
      LIMIT ?
    `;
    
    const rows = await this.db.all(sql, [postId, limit]);
    const comments = rows.map(row => this.mapRowToComment(row));
    
    // Строим дерево комментариев
    const commentMap = new Map();
    const rootComments = [];
    
    // Создаем мапу всех комментариев
    comments.forEach(comment => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });
    
    // Строим дерево
    comments.forEach(comment => {
      if (comment.parentCommentId) {
        const parent = commentMap.get(comment.parentCommentId);
        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });
    
    return rootComments;
  }

  mapRowToComment(row) {
    const comment = new Comment({
      id: row.id,
      postId: row.postId,
      userId: row.userId,
      content: row.content,
      parentCommentId: row.parentCommentId,
      likesCount: row.likesCount,
      repliesCount: row.repliesCount,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });

    // Добавляем информацию о пользователе
    if (row.firstName) {
      comment.user = {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email
      };
    }

    return comment;
  }
}

function createCommentRepository(database) {
  return new CommentRepository(database);
}

module.exports = { CommentRepository, createCommentRepository };
