import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PublicUser, User } from './user.entity.js';

/**
 * In-memory user store. Data is lost on restart.
 * Swap the Map for a repository when a database is added.
 */
@Injectable()
export class UsersService {
  private readonly users = new Map<string, User>();

  async findByEmail(email: string): Promise<User | undefined> {
    const normalized = email.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === normalized) return user;
    }
    return undefined;
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async create(email: string, passwordHash: string): Promise<User> {
    const normalized = email.trim().toLowerCase();
    if (await this.findByEmail(normalized)) {
      throw new ConflictException('Email is already registered');
    }
    const user: User = {
      id: randomUUID(),
      email: normalized,
      passwordHash,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  toPublic({ passwordHash: _passwordHash, ...rest }: User): PublicUser {
    return rest;
  }
}
