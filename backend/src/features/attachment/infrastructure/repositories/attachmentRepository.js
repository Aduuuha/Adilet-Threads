const { IAttachmentRepository } = require('../../domain/repositories/IAttachmentRepository');
const { Attachment } = require('../../domain/entities/Attachment');

class AttachmentRepository extends IAttachmentRepository {
  static dependencies = ['Database'];
  
  constructor(database) {
    super();
    this.db = database;
  }

  async create(attachment) {
    const sql = `
      INSERT INTO attachments (postId, type, filename, originalName, mimeType, size, url, thumbnailUrl, metadata, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      attachment.postId,
      attachment.type,
      attachment.filename,
      attachment.originalName,
      attachment.mimeType,
      attachment.size,
      attachment.url,
      attachment.thumbnailUrl,
      JSON.stringify(attachment.metadata),
      attachment.createdAt.toISOString()
    ];

    const result = await this.db.run(sql, params);
    return await this.findById(result.id);
  }

  async findById(id) {
    const sql = 'SELECT * FROM attachments WHERE id = ?';
    const row = await this.db.get(sql, [id]);
    return row ? this.mapRowToAttachment(row) : null;
  }

  async findByPostId(postId) {
    const sql = 'SELECT * FROM attachments WHERE postId = ? ORDER BY createdAt ASC';
    const rows = await this.db.all(sql, [postId]);
    return rows.map(row => this.mapRowToAttachment(row));
  }

  async update(id, attachmentData) {
    const fields = [];
    const params = [];

    Object.keys(attachmentData).forEach(key => {
      if (attachmentData[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (key === 'metadata') {
          params.push(JSON.stringify(attachmentData[key]));
        } else if (attachmentData[key] instanceof Date) {
          params.push(attachmentData[key].toISOString());
        } else {
          params.push(attachmentData[key]);
        }
      }
    });

    if (fields.length === 0) return null;

    const sql = `UPDATE attachments SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await this.db.run(sql, params);
    return await this.findById(id);
  }

  async delete(id) {
    const sql = 'DELETE FROM attachments WHERE id = ?';
    const result = await this.db.run(sql, [id]);
    return result.changes > 0;
  }

  async deleteByPostId(postId) {
    const sql = 'DELETE FROM attachments WHERE postId = ?';
    const result = await this.db.run(sql, [postId]);
    return result.changes;
  }

  async findAll(options = {}) {
    const { limit = 50, offset = 0, type = null, orderBy = 'createdAt', order = 'DESC' } = options;
    
    let sql = 'SELECT * FROM attachments WHERE 1=1';
    const params = [];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    sql += ` ORDER BY ${orderBy} ${order} LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);
    return rows.map(row => this.mapRowToAttachment(row));
  }

  async count(filters = {}) {
    const { type = null, postId = null } = filters;
    
    let sql = 'SELECT COUNT(*) as count FROM attachments WHERE 1=1';
    const params = [];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    if (postId) {
      sql += ' AND postId = ?';
      params.push(postId);
    }

    const result = await this.db.get(sql, params);
    return result.count;
  }

  async findByType(type, options = {}) {
    const { limit = 50, offset = 0, orderBy = 'createdAt', order = 'DESC' } = options;
    
    const sql = `
      SELECT * FROM attachments 
      WHERE type = ? 
      ORDER BY ${orderBy} ${order} 
      LIMIT ? OFFSET ?
    `;
    
    const rows = await this.db.all(sql, [type, limit, offset]);
    return rows.map(row => this.mapRowToAttachment(row));
  }

  async getTotalSize(filters = {}) {
    const { type = null, postId = null } = filters;
    
    let sql = 'SELECT SUM(size) as totalSize FROM attachments WHERE 1=1';
    const params = [];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    if (postId) {
      sql += ' AND postId = ?';
      params.push(postId);
    }

    const result = await this.db.get(sql, params);
    return result.totalSize || 0;
  }

  mapRowToAttachment(row) {
    return new Attachment({
      id: row.id,
      postId: row.postId,
      type: row.type,
      filename: row.filename,
      originalName: row.originalName,
      mimeType: row.mimeType,
      size: row.size,
      url: row.url,
      thumbnailUrl: row.thumbnailUrl,
      metadata: row.metadata ? JSON.parse(row.metadata) : {},
      createdAt: new Date(row.createdAt)
    });
  }
}

function createAttachmentRepository(database) {
  return new AttachmentRepository(database);
}

module.exports = { AttachmentRepository, createAttachmentRepository };
