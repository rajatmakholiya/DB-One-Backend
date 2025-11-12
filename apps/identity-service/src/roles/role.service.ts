import { Injectable } from '@nestjs/common';
import { RoleDao } from './role.dao';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RolePermissionDto } from './dto/role-permission.dto';
import { RoleBO, PermissionBO } from './role.bo';
import { AppLoggerService } from 'common';

@Injectable()
export class RoleService {
  constructor(
    private readonly roleDao: RoleDao,
    private readonly logger: AppLoggerService,
  ) {}

  async createRole(dto: CreateRoleDto): Promise<RoleBO> {
    this.logger.log('Creating new role', {
      context: RoleService.name,
      name: dto.name,
    });
    const role = await this.roleDao.createRole(dto);
    this.logger.log('Role created', {
      context: RoleService.name,
      roleId: role.id,
    });
    return new RoleBO(role);
  }

  async assignRole(dto: AssignRoleDto) {
    this.logger.log('Assigning role to user', {
      context: RoleService.name,
      userId: dto.userId,
      roleId: dto.roleId,
    });
    return this.roleDao.assignRole(dto.userId, dto.roleId);
  }

  async addPermission(dto: RolePermissionDto): Promise<PermissionBO> {
    this.logger.log('Adding permission to role', {
      context: RoleService.name,
      roleId: dto.roleId,
      permission: dto.permission,
    });
    const perm = await this.roleDao.addPermission(dto.roleId, dto.permission);
    return new PermissionBO(perm);
  }

  async getRoles(): Promise<RoleBO[]> {
    this.logger.log('Fetching all roles', { context: RoleService.name });
    const roles = await this.roleDao.getRoles();
    return roles.map((r) => new RoleBO(r));
  }

  async getPermissions(roleId: string): Promise<PermissionBO[]> {
    this.logger.log('Fetching role permissions', {
      context: RoleService.name,
      roleId,
    });
    const perms = await this.roleDao.getPermissions(roleId);
    return perms.map((p) => new PermissionBO(p));
  }
}
