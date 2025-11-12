import { Body, Controller, Get, Post } from '@nestjs/common';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RolePermissionDto } from './dto/role-permission.dto';
import { AppLoggerService } from 'common';

@Controller('roles')
export class RoleController {
  constructor(
    private readonly roleService: RoleService,
    private readonly logger: AppLoggerService,
  ) {}

  @Post()
  async create(@Body() dto: CreateRoleDto) {
    this.logger.log('Creating role', {
      context: RoleController.name,
      name: dto.name,
    });
    return this.roleService.createRole(dto);
  }

  @Get()
  async getAll() {
    this.logger.log('Listing roles', { context: RoleController.name });
    return this.roleService.getRoles();
  }

  @Post('assign')
  async assign(@Body() dto: AssignRoleDto) {
    this.logger.log('Assigning role to user', {
      context: RoleController.name,
      userId: dto.userId,
      roleId: dto.roleId,
    });
    return this.roleService.assignRole(dto);
  }

  @Post('permission')
  async addPermission(@Body() dto: RolePermissionDto) {
    this.logger.log('Adding permission to role', {
      context: RoleController.name,
      roleId: dto.roleId,
      permission: dto.permission,
    });
    return this.roleService.addPermission(dto);
  }
}
