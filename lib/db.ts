import Database from "better-sqlite3";
import path from "path";

const dbPath = process.env.DATABASE_URL?.startsWith("file:")
  ? process.env.DATABASE_URL.replace("file:", "").trim()
  : path.join(process.cwd(), "data", "bodygram.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    const dir = path.dirname(dbPath);
    const fs = require("fs");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    initSchema(db);
  }
  return db;
}

function initSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_codes_code ON codes(code);
    CREATE INDEX IF NOT EXISTS idx_codes_used_at ON codes(used_at);

    CREATE TABLE IF NOT EXISTS scan_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code_id INTEGER NOT NULL,
      scanning_session_id TEXT NOT NULL,
      customer_name TEXT,
      customer_email TEXT,
      results_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (code_id) REFERENCES codes(id)
    );
    CREATE INDEX IF NOT EXISTS idx_scan_results_session ON scan_results(scanning_session_id);
  `);
}

export { getDb, initSchema };

export type CodeRow = {
  id: number;
  code: string;
  used_at: string | null;
  created_at: string;
};

export type ScanResultRow = {
  id: number;
  code_id: number;
  scanning_session_id: string;
  customer_name: string | null;
  customer_email: string | null;
  results_json: string | null;
  created_at: string;
};
