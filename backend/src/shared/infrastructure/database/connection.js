const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
  }

  async connect() {
    return new Promise((resolve, reject) => {
      // Ensure data directory exists
      const dataDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          // Enable foreign keys
          this.db.run('PRAGMA foreign_keys = ON');
          resolve(this.db);
        }
      });
    });
  }

  async close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  getDb() {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db;
  }

  async run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  async get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
}

// Database schema creation
async function createTables(db) {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      firstName TEXT,
      lastName TEXT,
      role TEXT DEFAULT 'user' CHECK(role IN ('admin', 'user')),
      apiKey TEXT UNIQUE NOT NULL,
      isBlocked INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createSessionsTable = `
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      sessionId TEXT UNIQUE NOT NULL,
      userAgent TEXT,
      ipAddress TEXT,
      country TEXT,
      device TEXT,
      browser TEXT,
      os TEXT,
      loginTime DATETIME DEFAULT CURRENT_TIMESTAMP,
      lastActivity DATETIME DEFAULT CURRENT_TIMESTAMP,
      isActive INTEGER DEFAULT 1,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
    )
  `;

  const createPostsTable = `
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      content TEXT NOT NULL,
      parentPostId INTEGER NULL,
      isRepost INTEGER DEFAULT 0,
      likesCount INTEGER DEFAULT 0,
      repostsCount INTEGER DEFAULT 0,
      commentsCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (parentPostId) REFERENCES posts (id) ON DELETE CASCADE
    )
  `;

  const createCommentsTable = `
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      postId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      content TEXT NOT NULL,
      parentCommentId INTEGER NULL,
      likesCount INTEGER DEFAULT 0,
      repliesCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (parentCommentId) REFERENCES comments (id) ON DELETE CASCADE
    )
  `;

  const createLikesTable = `
    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      postId INTEGER NULL,
      commentId INTEGER NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE,
      FOREIGN KEY (commentId) REFERENCES comments (id) ON DELETE CASCADE,
      UNIQUE(userId, postId),
      UNIQUE(userId, commentId),
      CHECK((postId IS NOT NULL AND commentId IS NULL) OR (postId IS NULL AND commentId IS NOT NULL))
    )
  `;

  const createAttachmentsTable = `
    CREATE TABLE IF NOT EXISTS attachments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      postId INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('image', 'video', 'audio', 'document')),
      filename TEXT NOT NULL,
      originalName TEXT NOT NULL,
      mimeType TEXT NOT NULL,
      size INTEGER NOT NULL,
      url TEXT NOT NULL,
      thumbnailUrl TEXT NULL,
      metadata TEXT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (postId) REFERENCES posts (id) ON DELETE CASCADE
    )
  `;

  const createIndexes = `
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_apiKey ON users(apiKey);
    CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions(userId);
    CREATE INDEX IF NOT EXISTS idx_sessions_sessionId ON sessions(sessionId);
    CREATE INDEX IF NOT EXISTS idx_sessions_lastActivity ON sessions(lastActivity);
    CREATE INDEX IF NOT EXISTS idx_posts_userId ON posts(userId);
    CREATE INDEX IF NOT EXISTS idx_posts_createdAt ON posts(createdAt);
    CREATE INDEX IF NOT EXISTS idx_posts_parentPostId ON posts(parentPostId);
    CREATE INDEX IF NOT EXISTS idx_comments_postId ON comments(postId);
    CREATE INDEX IF NOT EXISTS idx_comments_userId ON comments(userId);
    CREATE INDEX IF NOT EXISTS idx_comments_parentCommentId ON comments(parentCommentId);
    CREATE INDEX IF NOT EXISTS idx_comments_createdAt ON comments(createdAt);
    CREATE INDEX IF NOT EXISTS idx_likes_userId ON likes(userId);
    CREATE INDEX IF NOT EXISTS idx_likes_postId ON likes(postId);
    CREATE INDEX IF NOT EXISTS idx_likes_commentId ON likes(commentId);
    CREATE INDEX IF NOT EXISTS idx_attachments_postId ON attachments(postId);
    CREATE INDEX IF NOT EXISTS idx_attachments_type ON attachments(type);
  `;

  try {
    await db.run(createUsersTable);
    await db.run(createSessionsTable);
    await db.run(createPostsTable);
    await db.run(createCommentsTable);
    await db.run(createLikesTable);
    await db.run(createAttachmentsTable);
    
    // Create indexes
    const indexQueries = createIndexes.split(';').filter(q => q.trim());
    for (const query of indexQueries) {
      await db.run(query);
    }
    
    console.log('Database tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
}

async function createDatabase() {
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'database.sqlite');
  const database = new Database(dbPath);
  
  await database.connect();
  await createTables(database);
  
  return database;
}

module.exports = {
  Database,
  createDatabase,
  createTables
};

