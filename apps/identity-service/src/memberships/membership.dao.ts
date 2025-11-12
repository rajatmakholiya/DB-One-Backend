import { Injectable } from '@nestjs/common';
import { PrismaService } from 'common';
import { IdentityMembership, Prisma } from '@prisma/client';

@Injectable()
export class MembershipDao {
  constructor(private readonly prisma: PrismaService) {}

  addMembership(
    data: Prisma.IdentityMembershipUncheckedCreateInput,
  ): Promise<IdentityMembership> {
    return this.prisma.identityMembership.create({ data });
  }

  findMembership(
    userId: string,
    orgId: string,
  ): Promise<IdentityMembership | null> {
    return this.prisma.identityMembership.findFirst({
      where: { userId, organizationId: orgId },
    });
  }

  updateMembership(
    id: string,
    data: Partial<IdentityMembership>,
  ): Promise<IdentityMembership> {
    return this.prisma.identityMembership.update({
      where: { id },
      data,
    });
  }

  removeMembership(id: string): Promise<IdentityMembership> {
    return this.prisma.identityMembership.delete({ where: { id } });
  }

  listByUser(userId: string): Promise<IdentityMembership[]> {
    return this.prisma.identityMembership.findMany({
      where: { userId },
      include: { organization: true, role: true },
    });
  }
}
