import { Module } from "@nestjs/common";
import { MetadataService } from "./metadata.service.js";
import { MetadataController } from "./metadata.controller.js";
import { PrismaService } from "../../common/prisma/prisma.service.js";

@Module({
  controllers: [MetadataController],
  providers: [MetadataService, PrismaService],
})
export class MetadataModule {}
