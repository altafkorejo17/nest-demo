import { Module } from '@nestjs/common';
import { AuthenticationModule, type Duration } from '@nestjs/authentication';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuth } from './jwt-auth.provider.js';
import './authentication-types.js';

// HS256 needs a secret of at least 32 bytes.
const DEV_JWT_SECRET = 'dev-only-insecure-secret-change-me-0123456789';

@Module({
  imports: [
    UsersModule,
    // Registers the global guard: every route needs a signed-in user unless it's @Public().
    AuthenticationModule.forRootAsync({
      useFactory: () => {
        const key = process.env.JWT_SECRET;
        if (!key && process.env.NODE_ENV === 'production') {
          throw new Error('JWT_SECRET must be set in production');
        }
        return {
          accessToken: {
            key: key ?? DEV_JWT_SECRET,
            issuer: 'nest-demo',
            audience: 'nest-demo',
            ttl: (process.env.JWT_EXPIRES_IN ?? '1h') as Duration,
          },
          refreshToken: false,
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth],
})
export class AuthModule {}
