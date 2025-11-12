import {
  Controller,
  Get,
  Patch,
  Body,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { OptionalJwtGuard } from "common/guards/optional-jwt.guard.js";
import { MetadataService } from "./metadata.service.js";
import { UpsertMetaDto } from "./dto/upsert-meta.dto.js";

@Controller("users/meta")
@UseGuards(OptionalJwtGuard)
export class MetadataController {
  constructor(private svc: MetadataService) {}

  @Get()
  async get(@Req() req: any, @Query("key") key: string) {
    return this.svc.get(req.user.sub, key);
  }

  @Patch()
  async upsert(@Req() req: any, @Body() dto: UpsertMetaDto) {
    return this.svc.upsert(req.user.sub, dto);
  }
}
