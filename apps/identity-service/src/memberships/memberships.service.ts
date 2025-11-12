import { Injectable } from '@nestjs/common';
import { MembershipDao } from './membership.dao';
import { MembershipBO } from './membership.bo';
import { AddMembershipDto } from './dto/add-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import { AppLoggerService } from 'common';

@Injectable()
export class MembershipService {
  constructor(
    private readonly dao: MembershipDao,
    private readonly logger: AppLoggerService,
  ) {}

  async add(dto: AddMembershipDto): Promise<MembershipBO> {
    this.logger.log('Creating membership', {
      context: MembershipService.name,
      userId: dto.userId,
      organizationId: dto.organizationId,
      roleId: dto.roleId ?? null,
    });
    const membership = await this.dao.addMembership({
      userId: dto.userId,
      organizationId: dto.organizationId,
      roleId: dto.roleId,
    });
    this.logger.log('Membership created', {
      context: MembershipService.name,
      membershipId: membership.id,
    });
    return new MembershipBO(membership);
  }

  async update(id: string, dto: UpdateMembershipDto): Promise<MembershipBO> {
    this.logger.log('Updating membership', {
      context: MembershipService.name,
      membershipId: id,
    });
    const membership = await this.dao.updateMembership(id, dto);
    return new MembershipBO(membership);
  }

  async remove(id: string): Promise<{ message: string }> {
    this.logger.log('Removing membership', {
      context: MembershipService.name,
      membershipId: id,
    });
    await this.dao.removeMembership(id);
    return { message: 'Membership removed successfully' };
  }

  async listForUser(userId: string): Promise<MembershipBO[]> {
    this.logger.log('Fetching memberships for user', {
      context: MembershipService.name,
      userId,
    });
    const memberships = await this.dao.listByUser(userId);
    return memberships.map((m) => new MembershipBO(m));
  }
}
