import { Injectable } from '@nestjs/common';
import { IdentityAddress, Prisma } from '@prisma/client';
import { PrismaService } from 'common';

@Injectable()
export class AddressRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(
    data: Prisma.IdentityAddressUncheckedCreateInput,
  ): Promise<IdentityAddress> {
    return this.prisma.identityAddress.create({ data });
  }

  findByUserId(userId: string): Promise<IdentityAddress[]> {
    return this.prisma.identityAddress.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  clearDefault(
    userId: string,
    organizationId: string | null,
  ): Promise<Prisma.BatchPayload> {
    return this.prisma.identityAddress.updateMany({
      where: {
        userId,
        organizationId: organizationId === null ? null : organizationId,
      },
      data: { isDefault: false },
    });
  }
}
