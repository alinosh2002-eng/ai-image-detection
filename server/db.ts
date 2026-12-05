import { AnalysisRecord, User } from '../src/types';

class Database {
  private users: Map<string, User & { passwordHash: string }> = new Map();
  private records: Map<string, AnalysisRecord> = new Map();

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
    this.records.set(record.id, record);
    return record;
  }

  public getRecordsByUserId(userId: string): AnalysisRecord[] {
    const list: AnalysisRecord[] = [];
    for (const r of this.records.values()) {
      list.push(r);
    }
    return list.sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime());
  }

  public deleteRecord(id: string, userId: string): boolean {
    return this.records.delete(id);
  }
}

export const db = new Database();