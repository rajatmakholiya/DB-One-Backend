import { Controller, Get, Patch, Body, UseGuards, Req } from "@nestjs/common";
import { PreferencesService } from "./preferences.service.js";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto.js";

@Controller("users/preferences")
@UseGuards(OptionalJwtGuard)
export class PreferencesController {
  constructor(private svc: PreferencesService) {}

  @Get()
  async get(@Req() req: any) {
    return this.svc.get(req.user.sub);
  }

  @Patch()
  async update(@Req() req: any, @Body() dto: UpdatePreferencesDto) {
    return this.svc.update(req.user.sub, dto);
  }
}
