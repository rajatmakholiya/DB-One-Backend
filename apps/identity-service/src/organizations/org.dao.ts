import { Injectable } from '@nestjs/common';
import { Organization, Prisma } from '@prisma/client';
import { PrismaService } from 'common';

@Injectable()
export class OrgDao {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.OrganizationUncheckedCreateInput): Promise<Organization> {
    return this.prisma.organization.create({ data });
  }

  findById(id: string): Promise<Organization | null> {
    return this.prisma.organization.findUnique({ where: { id } });
  }

  update(
    id: string,
    data: Prisma.OrganizationUpdateInput,
  ): Promise<Organization> {
    return this.prisma.organization.update({ where: { id }, data });
  }
}
