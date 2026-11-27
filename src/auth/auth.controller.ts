import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  CurrentUser,
  PasswordHasher,
  Public,
  SignInService,
} from '@nestjs/authentication';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.entity.js';
import { CredentialsDto } from './dto/credentials.dto.js';
import { UserDto } from './dto/user.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly users: UsersService,
    private readonly hasher: PasswordHasher,
    private readonly signIn: SignInService,
  ) { }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Create an account and sign in (sets the session cookie)' })
  @ApiCreatedResponse({ type: UserDto })
  @ApiBadRequestResponse({ description: 'Invalid email or password shorter than 8 characters' })
  @ApiConflictResponse({ description: 'Email already registered' })
  async register(@Body() body: CredentialsDto) {
    const { email, password } = this.check(body);
    if (await this.users.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
    const user = await this.users.create(email, await this.hasher.hash(password));
    // Creates a session row and sets the cookie on the response.
    await this.signIn.signIn(user.id);
    return user;
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Sign in with email and password (sets the session cookie)' })
  @ApiOkResponse({ type: UserDto })
  @ApiBadRequestResponse({ description: 'Invalid email or password shorter than 8 characters' })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  async login(@Body() body: CredentialsDto) {
    const { email, password } = this.check(body);
    const user = await this.users.findByEmail(email);
    // verify() checks a dummy hash for unknown users, so timing doesn't leak which emails exist.
    if (!(await this.hasher.verify(password, user?.passwordHash)) || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.signIn.signIn(user.id);
    return { id: user.id, email: user.email };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Sign out this browser (deletes the session, clears the cookie)' })
  @ApiNoContentResponse()
  async logout() {
    await this.signIn.signOut();
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ type: UserDto })
  @ApiUnauthorizedResponse({ description: 'No session cookie, or the session expired' })
  me(@CurrentUser() user: User) {
    return user;
  }

  private check({ email, password }: Partial<CredentialsDto>) {
    if (typeof email !== 'string' || !email.includes('@')) {
      throw new BadRequestException('A valid email is required');
    }
    if (typeof password !== 'string' || password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    return { email, password };
  }
}
