import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.entity.js';

// Reads the session cookie, checks the session exists and hasn't expired,
// and loads the user it belongs to.
@Injectable()
export class SessionUserProvider extends SessionCookieProvider<User> {
  constructor(
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate({ userId }: SessionRecord) {
    return this.users.findById(userId);
  }
}
