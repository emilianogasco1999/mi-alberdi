import { prisma } from '@core/infrastructure/database/prisma.service.js';
import type { User } from '../../domain/entities/User.js';
import type { IAuthRepository } from '../../domain/repositories/IAuthRepository.js';
import { UserMapper } from '../mappers/user.mapper.js';

export class AuthRepositoryImpl implements IAuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    const raw = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    return raw ? UserMapper.toDomain(raw) : null;
  }

  async findById(id: string): Promise<User | null> {
    const raw = await prisma.user.findUnique({
      where: { id },
    });
    return raw ? UserMapper.toDomain(raw) : null;
  }
}
