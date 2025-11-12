import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaService } from "../integrations/prisma.service.js";
import { RedisService } from "../integrations/redis.service.js";
import { JwtTokenService } from "../auth/jwt.service.js";

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || "dev-secret",
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
    }),
  ],
  providers: [PrismaService, RedisService, JwtTokenService],
  exports: [PrismaService, RedisService, JwtTokenService, JwtModule],
})
export class CommonModule {}
