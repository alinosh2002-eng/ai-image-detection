import fs from 'fs';
import path from 'path';
import SQLite from 'better-sqlite3';
import { AnalysisRecord, User } from '../src/types';

// History is stored in a SQLite file (default: data/truthlens.db) so it survives server restarts.
// Users are still kept in memory (prototype): accounts are lost on restart.
const DB_FILE = process.env.DB_PATH || path.resolve('data', 'truthlens.db');
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const sqlite = new SQLite(DB_FILE);
sqlite.pragma('journal_mode = WAL');
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS analysis_records (
    id            TEXT PRIMARY KEY,
    user_id       TEXT NOT NULL,
    image_name    TEXT NOT NULL,
    classification TEXT NOT NULL,
    confidence    REAL NOT NULL,
    analysis_date TEXT NOT NULL,
    record_json   TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_records_date ON analysis_records(analysis_date DESC);
`);

const insertRecord = sqlite.prepare(`
  INSERT OR REPLACE INTO analysis_records
    (id, user_id, image_name, classification, confidence, analysis_date, record_json)
  VALUES (@id, @user_id, @image_name, @classification, @confidence, @analysis_date, @record_json)
`);
const selectRecords = sqlite.prepare(
  'SELECT record_json FROM analysis_records ORDER BY analysis_date DESC'
);
const deleteRecordStmt = sqlite.prepare('DELETE FROM analysis_records WHERE id = ?');

class Database {
  private users: Map<string, User & { passwordHash: string }> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    const demoUser = {
      id: 'usr_grad_001',
      name: 'Alex Rivera (Project Lead)',
      email: 'student@gradproject.edu',
      passwordHash: 'password123',
      role: 'Student / Researcher',
      createdAt: '2026-09-15T09:00:00Z',
    };
    this.users.set(demoUser.email.toLowerCase(), demoUser);
  }

  public findUserByEmail(email: string) {
    return this.users.get(email.toLowerCase().trim());
  }

  public findUserById(id: string) {
    for (const u of this.users.values()) {
      if (u.id === id) {
        const { passwordHash: _, ...safeUser } = u;
        return safeUser;
      }
    }
    return undefined;
  }

  public createUser(name: string, email: string, passwordHash: string): User {
    const id = `usr_${Date.now()}`;
    const newUser = { id, name, email: email.toLowerCase().trim(), passwordHash, role: 'Project User', createdAt: new Date().toISOString() };
    this.users.set(newUser.email, newUser);
    const { passwordHash: _, ...safeUser } = newUser;
    return safeUser;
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

  // Same behaviour as the previous in-memory version: returns all records, newest first.
  public getRecordsByUserId(userId: string): AnalysisRecord[] {
    const rows = selectRecords.all() as { record_json: string }[];
    return rows.map((row) => JSON.parse(row.record_json) as AnalysisRecord);
  }

  public deleteRecord(id: string, userId: string): boolean {
    return deleteRecordStmt.run(id).changes > 0;
  }
}

export const db = new Database();