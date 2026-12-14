import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import SQLite from 'better-sqlite3';
import { AnalysisRecord, User } from '../src/types';

// Users and analysis history are stored in a SQLite file (default: data/truthlens.db)
// so they survive server restarts. Passwords are hashed with scrypt (random salt).
const DB_FILE = process.env.DB_PATH || path.resolve('data', 'truthlens.db');
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const sqlite = new SQLite(DB_FILE);
sqlite.pragma('journal_mode = WAL');
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT,
    created_at    TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS analysis_records (
    id             TEXT PRIMARY KEY,
    user_id        TEXT NOT NULL,
    image_name     TEXT NOT NULL,
    classification TEXT NOT NULL,
    confidence     REAL NOT NULL,
    analysis_date  TEXT NOT NULL,
    record_json    TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_records_user_date ON analysis_records(user_id, analysis_date DESC);
`);

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyStoredPassword(stored: string, password: string): boolean {
  const [salt, hash] = (stored || '').split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

type UserRow = { id: string; name: string; email: string; password_hash: string; role: string | null; created_at: string };

const selectUserByEmail = sqlite.prepare('SELECT * FROM users WHERE email = ?');
const selectUserById = sqlite.prepare('SELECT * FROM users WHERE id = ?');
const insertUser = sqlite.prepare(
  'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (@id, @name, @email, @password_hash, @role, @created_at)'
);
const insertRecord = sqlite.prepare(`
  INSERT OR REPLACE INTO analysis_records
    (id, user_id, image_name, classification, confidence, analysis_date, record_json)
  VALUES (@id, @user_id, @image_name, @classification, @confidence, @analysis_date, @record_json)
`);
const selectRecordsByUser = sqlite.prepare(
  'SELECT record_json FROM analysis_records WHERE user_id = ? ORDER BY analysis_date DESC'
);
const deleteRecordStmt = sqlite.prepare('DELETE FROM analysis_records WHERE id = ? AND user_id = ?');

class Database {
  constructor() {
    this.seed();
  }

  private seed() {
    if (selectUserByEmail.get('student@gradproject.edu')) return;
    insertUser.run({
      id: 'usr_grad_001',
      name: 'Alex Rivera (Project Lead)',
      email: 'student@gradproject.edu',
      password_hash: hashPassword('password123'),
      role: 'Student / Researcher',
      created_at: '2026-09-15T09:00:00Z',
    });
  }

  // Returns the user including passwordHash (a scrypt "salt:hash" string), as before.
  public findUserByEmail(email: string) {
    const row = selectUserByEmail.get(String(email || '').toLowerCase().trim()) as UserRow | undefined;
    if (!row) return undefined;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role ?? undefined,
      createdAt: row.created_at,
      passwordHash: row.password_hash,
    };
  }

  public findUserById(id: string): User | undefined {
    const row = selectUserById.get(id) as UserRow | undefined;
    if (!row) return undefined;
    return { id: row.id, name: row.name, email: row.email, role: row.role ?? undefined, createdAt: row.created_at };
  }

  public verifyPassword(storedHash: string, password: string): boolean {
    return verifyStoredPassword(storedHash, password);
  }

  // Receives the plain password and stores only its scrypt hash.
  public createUser(name: string, email: string, password: string): User {
    const user = {
      id: `usr_${Date.now()}`,
      name,
      email: email.toLowerCase().trim(),
      role: 'Project User',
      created_at: new Date().toISOString(),
    };
    insertUser.run({ ...user, password_hash: hashPassword(password) });
    return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.created_at };
  }

  public createRecord(record: AnalysisRecord): AnalysisRecord {
    insertRecord.run({
      id: record.id,
      user_id: record.userId,
      image_name: record.imageName,
      classification: record.classification,
      confidence: record.confidence,
      analysis_date: record.analysisDate,
      record_json: JSON.stringify(record),
    });
    return record;
  }

  public getRecordsByUserId(userId: string): AnalysisRecord[] {
    const rows = selectRecordsByUser.all(userId) as { record_json: string }[];
    return rows.map((row) => JSON.parse(row.record_json) as AnalysisRecord);
  }

  public deleteRecord(id: string, userId: string): boolean {
    return deleteRecordStmt.run(id, userId).changes > 0;
  }
}

export const db = new Database();