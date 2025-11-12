import { Module } from "@nestjs/common";
import { PreferencesController } from "./preferences.controller.js";
import { PrismaService } from "../../common/prisma/prisma.service.js";
import { PreferencesService } from "./preferences.service.js";

@Module({
  controllers: [PreferencesController],
  providers: [PreferencesService, PrismaService],
})
export class PreferencesModule {}
