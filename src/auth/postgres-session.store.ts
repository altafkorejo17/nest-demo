import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { SessionEntity } from './session.entity.js';

// Keeps the package's sessions in Postgres instead of memory, so sign-ins
// survive restarts.
@Injectable()
export class PostgresSessionStore implements SessionStore {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly sessions: Repository<SessionEntity>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string) {
    const row = await this.sessions.findOneBy({ id });
    return row ? toRecord(row) : undefined;
  }

  async createSession(record: SessionRecord) {
    // Clean up expired sessions as new ones arrive, so the table stays small.
    await this.sessions.delete({ expiresAt: LessThan(record.createdAt) });
    await this.sessions.save(this.sessions.create({
      id: record.id,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastActiveAt: record.lastActiveAt,
      mfa: record.mfa ?? null,
      metadata: record.metadata ?? null,
    }));
  }

  async touchSession(id: string, lastActiveAt: Date) {
    // Conditional write: never revives a deleted session or moves time backwards.
    await this.sessions.update({ id, lastActiveAt: LessThan(lastActiveAt) }, { lastActiveAt });
  }

  async deleteSession(id: string) {
    const { affected } = await this.sessions.delete({ id });
    return (affected ?? 0) > 0;
  }

  async listUserSessions(userId: string) {
    const rows = await this.sessions.findBy({ userId });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string) {
    await this.sessions.delete({ userId });
  }
}

// The store contract wants optional fields absent, never null.
function toRecord(row: SessionEntity): SessionRecord {
  return {
    id: row.id,
    userId: row.userId,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    lastActiveAt: row.lastActiveAt,
    ...(row.mfa ? { mfa: row.mfa } : {}),
    ...(row.metadata ? { metadata: row.metadata } : {}),
  };
}
