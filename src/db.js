const Database = require("better-sqlite3");
const path = require("node:path");
const fs = require("node:fs");

/** 建立 SQLite 使用者資料庫；密碼欄位只保存 bcrypt 雜湊。 */
function createDatabase(filename = process.env.DB_FILE || "./data/app.sqlite") {
  if (filename !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  }
  const db = new Database(filename);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  return {
    findByEmail(email) {
      return db.prepare("SELECT id, email, password_hash, created_at FROM users WHERE email = ?").get(email);
    },
    findPublicById(id) {
      return db.prepare("SELECT id, email, created_at FROM users WHERE id = ?").get(id);
    },
    createUser(email, passwordHash) {
      const result = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(email, passwordHash);
      return this.findPublicById(Number(result.lastInsertRowid));
    },
    close() { db.close(); }
  };
}
module.exports = { createDatabase };
