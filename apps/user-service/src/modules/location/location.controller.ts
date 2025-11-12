import { Controller, Post, Get, Body, UseGuards, Req } from "@nestjs/common";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { LocationService } from "./location.service.js";
import { UpdateLocationDto } from "./dto/update-location.dto.js";

@Controller("users/location")
@UseGuards(OptionalJwtGuard)
export class LocationController {
  constructor(private svc: LocationService) {}

  @Post()
  async update(@Req() req: any, @Body() dto: UpdateLocationDto) {
    return this.svc.update(req.user.sub, dto);
  }

  @Get()
  async current(@Req() req: any) {
    return this.svc.current(req.user.sub);
  }

  @Get("history")
  async history(@Req() req: any) {
    return this.svc.history(req.user.sub, 50);
  }
}
