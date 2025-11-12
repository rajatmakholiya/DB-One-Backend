import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { UserAddressesService } from './user-addresses.service';
import { CreateAddressDto } from '../dto/create-address.dto';
import type { AuthenticatedRequest } from '../types/authenticated-request.type';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AppLoggerService } from 'common';

@Controller('auth/addresses')
@UseGuards(JwtAuthGuard)
export class UserAddressesController {
  constructor(
    private readonly addressesService: UserAddressesService,
    private readonly logger: AppLoggerService,
  ) {}

  @Post()
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAddressDto,
  ) {
    this.logger.log('Creating user address', {
      context: UserAddressesController.name,
      userId: req.user.sub,
      owner: dto.owner,
      isDefault: dto.isDefault ?? false,
    });
    const address = await this.addressesService.addAddress(req.user.sub, dto);
    return { address };
  }

  @Get()
  async list(@Req() req: AuthenticatedRequest) {
    this.logger.log('Listing user addresses', {
      context: UserAddressesController.name,
      userId: req.user.sub,
    });
    const addresses = await this.addressesService.listForUser(req.user.sub);
    return { addresses };
  }
}
