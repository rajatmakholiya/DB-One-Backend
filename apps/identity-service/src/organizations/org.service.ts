import { Injectable, NotFoundException } from '@nestjs/common';
import { OrgDao } from './org.dao';
import { OrgBO } from './org.bo';
import { CreateOrgDto } from './dto/create-org.dto';
import { UpdateOrgDto } from './dto/update-org.dto';
import { AppLoggerService } from 'common';

@Injectable()
export class OrgService {
  constructor(
    private readonly orgDao: OrgDao,
    private readonly logger: AppLoggerService,
  ) {}

  async createOrg(dto: CreateOrgDto): Promise<OrgBO> {
    this.logger.log('Creating organization', {
      context: OrgService.name,
      name: dto.name,
      type: dto.type,
    });
    const org = await this.orgDao.create({
      tenantId: 'default-tenant',
      name: dto.name,
      type: dto.type,
      status: dto.status ?? 'active',
    });
    this.logger.log('Organization created', {
      context: OrgService.name,
      organizationId: org.id,
    });
    return new OrgBO(org);
  }

  async getOrg(id: string): Promise<OrgBO> {
    this.logger.log('Fetching organization details', {
      context: OrgService.name,
      organizationId: id,
    });
    const org = await this.orgDao.findById(id);
    if (!org) throw new NotFoundException('Organization not found');
    return new OrgBO(org);
  }

  async updateOrg(id: string, dto: UpdateOrgDto): Promise<OrgBO> {
    this.logger.log('Updating organization', {
      context: OrgService.name,
      organizationId: id,
    });
    const org = await this.orgDao.update(id, dto);
    return new OrgBO(org);
  }
}
