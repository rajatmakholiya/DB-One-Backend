import { Injectable } from '@nestjs/common';
import { Role, UserRole, RolePermission, Prisma } from '@prisma/client';
import { PrismaService } from 'common';

@Injectable()
export class RoleDao {
  constructor(private readonly prisma: PrismaService) {}

  createRole(data: Prisma.RoleUncheckedCreateInput): Promise<Role> {
    return this.prisma.role.create({ data });
  }

  assignRole(userId: string, roleId: string): Promise<UserRole> {
    return this.prisma.userRole.create({ data: { userId, roleId } });
  }

  addPermission(roleId: string, permission: string): Promise<RolePermission> {
    return this.prisma.rolePermission.create({ data: { roleId, permission } });
  }

  getRoles(): Promise<Role[]> {
    return this.prisma.role.findMany();
  }

  getPermissions(roleId: string): Promise<RolePermission[]> {
    return this.prisma.rolePermission.findMany({ where: { roleId } });
  }
}
