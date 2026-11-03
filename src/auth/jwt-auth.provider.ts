import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/user.entity.js';

/**
 * Reads `Authorization: Bearer <jwt>`, verifies it with the module's
 * `accessToken` options, and loads the user the token belongs to.
 */
@Injectable()
export class JwtAuth extends JwtBearerProvider<PublicUser> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims): Promise<PublicUser | null> {
    const user = sub ? await this.usersService.findById(sub) : undefined;
    return user ? this.usersService.toPublic(user) : null; // null rejects the token
  }
}
