const { IPostRepository } = require('../../domain/repositories/IPostRepository');
const { Post } = require('../../domain/entities/Post');

class PostRepository extends IPostRepository {
  static dependencies = ['Database'];
  
  constructor(database) {
    super();
    this.db = database;
  }

  async create(post) {
    const sql = `
      INSERT INTO posts (userId, content, parentPostId, isRepost, likesCount, repostsCount, commentsCount, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      post.userId,
      post.content,
      post.parentPostId,
      post.isRepost ? 1 : 0,
      post.likesCount,
      post.repostsCount,
      post.commentsCount,
      post.createdAt.toISOString(),
      post.updatedAt.toISOString()
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.id = ?
    `;
    const row = await this.db.get(sql, [id]);
    return row ? await this.mapRowToPost(row) : null;
  }

  async findByUserId(userId, options = {}) {
    const { limit = 20, offset = 0, orderBy = 'createdAt', order = 'DESC' } = options;
    
    const sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.userId = ?
      ORDER BY ${orderBy} ${order}
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [userId, limit, offset]);
    return await Promise.all(rows.map(row => this.mapRowToPost(row)));
  }

  async update(id, postData) {
    const fields = [];
    const params = [];

    Object.keys(postData).forEach(key => {
      if (postData[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (key === 'isRepost') {
          params.push(postData[key] ? 1 : 0);
        } else if (postData[key] instanceof Date) {
          params.push(postData[key].toISOString());
        } else {
          params.push(postData[key]);
        }
      }
    });

    if (fields.length === 0) return null;

    const sql = `UPDATE posts SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await this.db.run(sql, params);
    return await this.findById(id);
  }

  async delete(id) {
    const sql = 'DELETE FROM posts WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async findAll(options = {}) {
    const { limit = 20, offset = 0, orderBy = 'createdAt', order = 'DESC', userId = null } = options;
    
    let sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE 1=1
    `;
    const params = [];

    if (userId) {
      sql += ' AND p.userId = ?';
      params.push(userId);
    }

    sql += ` ORDER BY ${orderBy} ${order} LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);
    return await Promise.all(rows.map(row => this.mapRowToPost(row)));
  }

  async getFeed(options = {}) {
    const { limit = 20, offset = 0, userId = null } = options;
    
    // Пока что простая лента - последние посты
    // В будущем можно добавить алгоритм на основе подписок
    let sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE 1=1
    `;
    const params = [];

    // Если указан пользователь, можно исключить заблокированных пользователей
    if (userId) {
      sql += ' AND u.isBlocked = 0';
    }

    sql += ' ORDER BY p.createdAt DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);
    return await Promise.all(rows.map(row => this.mapRowToPost(row)));
  }

  async count(filters = {}) {
    const { userId = null } = filters;
    
    let sql = 'SELECT COUNT(*) as count FROM posts WHERE 1=1';
    const params = [];

    if (userId) {
      sql += ' AND userId = ?';
      params.push(userId);
    }

    const result = await this.db.get(sql, params);
    return result.count;
  }

  async incrementLikes(id) {
    const sql = 'UPDATE posts SET likesCount = likesCount + 1, updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async decrementLikes(id) {
    const sql = 'UPDATE posts SET likesCount = MAX(0, likesCount - 1), updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async incrementReposts(id) {
    const sql = 'UPDATE posts SET repostsCount = repostsCount + 1, updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async decrementReposts(id) {
    const sql = 'UPDATE posts SET repostsCount = MAX(0, repostsCount - 1), updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async incrementComments(id) {
    const sql = 'UPDATE posts SET commentsCount = commentsCount + 1, updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async decrementComments(id) {
    const sql = 'UPDATE posts SET commentsCount = MAX(0, commentsCount - 1), updatedAt = ? WHERE id = ?';
    await this.db.run(sql, [new Date().toISOString(), id]);
    return await this.findById(id);
  }

  async findReposts(originalPostId, options = {}) {
    const { limit = 20, offset = 0 } = options;
    
    const sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.parentPostId = ? AND p.isRepost = 1
      ORDER BY p.createdAt DESC
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [originalPostId, limit, offset]);
    return await Promise.all(rows.map(row => this.mapRowToPost(row)));
  }

  async search(query, options = {}) {
    const { limit = 20, offset = 0 } = options;
    
    const sql = `
      SELECT p.*, u.firstName, u.lastName, u.email,
             (SELECT COUNT(*) FROM attachments WHERE postId = p.id) as attachmentCount
      FROM posts p
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.content LIKE ?
      ORDER BY p.createdAt DESC
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [`%${query}%`, limit, offset]);
    return await Promise.all(rows.map(row => this.mapRowToPost(row)));
  }

  async mapRowToPost(row) {
    const post = new Post({
      id: row.id,
      userId: row.userId,
      content: row.content,
      parentPostId: row.parentPostId,
      isRepost: Boolean(row.isRepost),
      likesCount: row.likesCount,
      repostsCount: row.repostsCount,
      commentsCount: row.commentsCount,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });

    // Добавляем информацию о пользователе
    if (row.firstName) {
      post.user = {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email
      };
    }

    // Загружаем вложения если есть
    if (row.attachmentCount > 0) {
      const attachmentSql = 'SELECT * FROM attachments WHERE postId = ?';
      const attachments = await this.db.all(attachmentSql, [row.id]);
      post.attachments = attachments.map(att => ({
        id: att.id,
        type: att.type,
        filename: att.filename,
        originalName: att.originalName,
        mimeType: att.mimeType,
        size: att.size,
        url: att.url,
        thumbnailUrl: att.thumbnailUrl,
        metadata: att.metadata ? JSON.parse(att.metadata) : {},
        createdAt: new Date(att.createdAt)
      }));
    }

    return post;
  }
}

function createPostRepository(database) {
  return new PostRepository(database);
}

module.exports = { PostRepository, createPostRepository };
