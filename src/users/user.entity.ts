import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', name: 'password_hash' })
  passwordHash: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

// What the app exposes: never the password hash.
export interface User {
  id: string;
  email: string;
}

// Types `@CurrentUser()` across the app.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
