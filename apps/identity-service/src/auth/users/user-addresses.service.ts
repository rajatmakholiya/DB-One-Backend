import { IdentityAddress, Prisma } from '@prisma/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { AddressRepository } from './address.repository';
import { AddressOwner, CreateAddressDto } from '../dto/create-address.dto';
import { AppLoggerService } from 'common';

@Injectable()
export class UserAddressesService {
  constructor(
    private readonly addressRepo: AddressRepository,
    private readonly logger: AppLoggerService,
  ) {}

  async addAddress(
    userId: string,
    dto: CreateAddressDto,
  ): Promise<IdentityAddress> {
    this.logger.log('Adding address for user', {
      context: UserAddressesService.name,
      userId,
      owner: dto.owner,
      isDefault: dto.isDefault ?? false,
    });
    if (dto.owner === AddressOwner.VENDOR && !dto.organizationId) {
      this.logger.warn('Missing organization for vendor address', {
        context: UserAddressesService.name,
        userId,
      });
      throw new BadRequestException(
        'organizationId is required when owner is VENDOR',
      );
    }

    if (dto.isDefault) {
      this.logger.log('Clearing existing default addresses', {
        context: UserAddressesService.name,
        userId,
        owner: dto.owner,
      });
      await this.addressRepo.clearDefault(
        userId,
        dto.owner === AddressOwner.VENDOR ? dto.organizationId! : null,
      );
    }

    const data: Prisma.IdentityAddressUncheckedCreateInput = {
      userId,
      organizationId:
        dto.owner === AddressOwner.VENDOR ? dto.organizationId! : null,
      type: dto.type,
      addressLine1: dto.addressLine1,
      addressLine2: dto.addressLine2 ?? null,
      city: dto.city,
      state: dto.state,
      country: dto.country,
      postalCode: dto.postalCode,
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
      isDefault: dto.isDefault ?? false,
    };

    const address = await this.addressRepo.create(data);
    this.logger.log('Address created for user', {
      context: UserAddressesService.name,
      userId,
      addressId: address.id,
      isDefault: address.isDefault,
    });
    return address;
  }

  async listForUser(userId: string): Promise<IdentityAddress[]> {
    this.logger.log('Listing addresses for user', {
      context: UserAddressesService.name,
      userId,
    });
    return this.addressRepo.findByUserId(userId);
  }
}
