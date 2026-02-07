/**
 * Seed one or more access codes into the database.
 * Usage: npm run db:seed
 * To add codes via env: SEED_CODES=code1,code2,code3 npm run db:seed
 */
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbPath = process.env.DATABASE_URL?.startsWith("file:")
  ? process.env.DATABASE_URL.replace("file:", "").trim()
  : path.join(process.cwd(), "data", "bodygram.db");

const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new Database(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    used_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_codes_code ON codes(code);
`);

const seedCodes = process.env.SEED_CODES
  ? process.env.SEED_CODES.split(",").map((c) => c.trim()).filter(Boolean)
  : ["DEMO-CODE-001", "DEMO-CODE-002"];

const insert = db.prepare("INSERT OR IGNORE INTO codes (code) VALUES (?)");
for (const code of seedCodes) {
  insert.run(code);
  console.log("Added code:", code);
}
db.close();
console.log("Seed done.");
