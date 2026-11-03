import type { PublicUser } from '../users/user.entity.js';

// Types @CurrentUser() and tells TokenService.issue() that no refresh token is returned.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: PublicUser;
    refreshTokens: false;
  }
}
