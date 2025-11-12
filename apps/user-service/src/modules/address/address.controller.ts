import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
} from "@nestjs/common";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { AddressService } from "./address.service.js";
import { CreateAddressDto } from "./dto/create-address.dto.js";
import { UpdateAddressDto } from "./dto/update-address.dto.js";

@Controller("users/addresses")
@UseGuards(OptionalJwtGuard)
export class AddressController {
  constructor(private svc: AddressService) {}

  @Get()
  async list(@Req() req: any) {
    return this.svc.list(req.user.sub);
  }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateAddressDto) {
    return this.svc.create(req.user.sub, dto);
  }

  @Patch(":id")
  async update(
    @Req() req: any,
    @Param("id") id: string,
    @Body() dto: UpdateAddressDto
  ) {
    return this.svc.update(req.user.sub, id, dto);
  }

  @Delete(":id")
  async remove(@Req() req: any, @Param("id") id: string) {
    return this.svc.remove(req.user.sub, id);
  }

  @Patch(":id/default")
  async setDefault(@Req() req: any, @Param("id") id: string) {
    return this.svc.setDefault(req.user.sub, id);
  }
}
