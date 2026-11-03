import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/user.entity.js';

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async register(email: string, password: string): Promise<AuthResponse> {
    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.usersService.create(email, passwordHash);
    return this.issue(this.usersService.toPublic(user), 'password');
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(email);
    // Passing undefined for an unknown user still does the hashing work,
    // so response time doesn't reveal which emails are registered.
    const valid = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issue(this.usersService.toPublic(user), 'password');
  }

  private async issue(user: PublicUser, method: string): Promise<AuthResponse> {
    const { accessToken, expiresIn } = await this.tokenService.issue(user.id, {
      method,
    });
    return { accessToken, expiresIn, user };
  }
}
