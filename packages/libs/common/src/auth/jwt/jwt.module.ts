import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { JwtTokenService } from "../jwt.service.js";
import { JwtStrategy } from "./jwt.strategy.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || "15m" },
    }),
  ],
  providers: [JwtTokenService, JwtStrategy, JwtAuthGuard],
  exports: [JwtTokenService, JwtAuthGuard, JwtStrategy, JwtModule],
})
export class JwtTokenModule {}
