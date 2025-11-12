import { Module } from "@nestjs/common";
import { PrismaService } from "../common/prisma.service";
import { JwtStrategy } from "../auth/jwt.strategy";
import { NatsClient } from "../common/nats.client";
import { FilesController } from "./files.controller";
import { FilesService } from "./files.service";

@Module({
  controllers: [FilesController],
  providers: [FilesService, PrismaService, JwtStrategy, NatsClient],
  exports: [FilesService],
})
export class FilesModule {}
