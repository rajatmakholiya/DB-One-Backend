import { Controller, Get, Patch, Body, UseGuards, Req } from "@nestjs/common";
import { ProfileService } from "./profile.service.js";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";

@Controller("users")
@UseGuards(OptionalJwtGuard)
export class ProfileController {
  constructor(private svc: ProfileService) {}

  @Get("me")
  async me(@Req() req: any) {
    return this.svc.me(req.user.sub, req.user.tenantId);
  }

  @Patch("profile")
  async update(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.svc.updateProfile(req.user.sub, req.user.tenantId, dto);
  }

  @Get("public/:id")
  async publicView(@Req() req: any) {
    // TODO: sanitize fields for public profiles if needed
    return this.svc.me(req.params.id, "public");
  }
}
