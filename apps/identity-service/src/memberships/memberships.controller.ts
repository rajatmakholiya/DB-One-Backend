import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { MembershipService } from './memberships.service';
import { AddMembershipDto } from './dto/add-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import { AppLoggerService } from 'common';

@Controller('memberships')
export class MembershipController {
  constructor(
    private readonly service: MembershipService,
    private readonly logger: AppLoggerService,
  ) {}

  @Post()
  async add(@Body() dto: AddMembershipDto) {
    this.logger.log('Adding membership', {
      context: MembershipController.name,
      userId: dto.userId,
      organizationId: dto.organizationId,
      roleId: dto.roleId ?? null,
    });
    return this.service.add(dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateMembershipDto) {
    this.logger.log('Updating membership', {
      context: MembershipController.name,
      membershipId: id,
    });
    return this.service.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    this.logger.log('Removing membership', {
      context: MembershipController.name,
      membershipId: id,
    });
    return this.service.remove(id);
  }

  @Get('user/:userId')
  async listForUser(@Param('userId') userId: string) {
    this.logger.log('Listing memberships for user', {
      context: MembershipController.name,
      userId,
    });
    return this.service.listForUser(userId);
  }
}
