import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { PostgresSessionStore } from './postgres-session.store.js';
import { SessionEntity } from './session.entity.js';
import { SessionUserProvider } from './session-user.provider.js';

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([SessionEntity])],
  controllers: [AuthController],
  providers: [PostgresSessionStore, SessionUserProvider],
})
export class AuthModule {}
