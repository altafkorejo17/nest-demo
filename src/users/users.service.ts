import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity, type User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.users.findOne({ where: { id }, select: { id: true, email: true } });
  }

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.users.findOneBy({ email: email.toLowerCase() });
  }

  async create(email: string, passwordHash: string): Promise<User> {
    const user = await this.users.save(
      this.users.create({ email: email.toLowerCase(), passwordHash }),
    );
    return { id: user.id, email: user.email };
  }
}
