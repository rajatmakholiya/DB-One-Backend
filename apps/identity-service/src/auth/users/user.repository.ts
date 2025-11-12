import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from 'common';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByPhone(phone: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  upsertByPhone(phone: string, role: string, tenantId: string): Promise<User> {
    return this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone, userType: role, tenantId },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  updateProfile(
    id: string,
    data: { name: string; email: string },
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  findDetailedById(id: string): Promise<UserWithRelations | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        organization: true,
        identityAddresses: {
          include: { organization: true },
          orderBy: { createdAt: 'desc' },
        },
        identityMemberships: {
          include: { organization: true, role: true },
          orderBy: { createdAt: 'desc' },
        },
        roles: {
          include: { role: true },
        },
      },
    });
  }
}

export type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    organization: true;
    identityAddresses: {
      include: { organization: true };
    };
    identityMemberships: {
      include: { organization: true; role: true };
    };
    roles: {
      include: { role: true };
    };
  };
}>;
