import { Controller, Post, Get, Body, UseGuards, Req } from "@nestjs/common";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { ActivityService } from "./activity.service.js";
import { LogActivityDto } from "./dto/log-activity.dto.js";

@Controller("users/activity")
@UseGuards(OptionalJwtGuard)
export class ActivityController {
  constructor(private svc: ActivityService) {}

  @Post()
  async log(@Req() req: any, @Body() dto: LogActivityDto) {
    return this.svc.log(req.user.sub, dto);
  }

  @Get()
  async list(@Req() req: any) {
    return this.svc.list(req.user.sub);
  }
}
