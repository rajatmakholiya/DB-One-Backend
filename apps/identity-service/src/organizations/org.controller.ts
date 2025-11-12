import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { OrgService } from './org.service';
import { CreateOrgDto } from './dto/create-org.dto';
import { UpdateOrgDto } from './dto/update-org.dto';
import { AppLoggerService } from 'common';

@Controller('orgs')
export class OrgController {
  constructor(
    private readonly orgService: OrgService,
    private readonly logger: AppLoggerService,
  ) {}

  @Post()
  async create(@Body() dto: CreateOrgDto) {
    this.logger.log('Creating organization', {
      context: OrgController.name,
      tenantId: 'default-tenant',
      name: dto.name,
    });
    return this.orgService.createOrg(dto);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    this.logger.log('Fetching organization', {
      context: OrgController.name,
      organizationId: id,
    });
    return this.orgService.getOrg(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateOrgDto) {
    this.logger.log('Updating organization', {
      context: OrgController.name,
      organizationId: id,
    });
    return this.orgService.updateOrg(id, dto);
  }
}
