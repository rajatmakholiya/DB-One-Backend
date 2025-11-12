import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginOtpDto } from './dto/login-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { RefreshDto } from './dto/refresh.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import type { AuthenticatedRequest } from './types/authenticated-request.type';
import type { UserProfileDto } from './dto/user-profile.dto';
import { AppLoggerService, JwtAuthGuard } from 'common';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly logger: AppLoggerService,
  ) {}

  @Post('login-otp')
  async loginOtp(@Body() dto: LoginOtpDto): Promise<any> {
    this.logger.log('Received login OTP request', {
      context: AuthController.name,
      phone: dto.phone,
    });
    return this.auth.sendOtp(dto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto): Promise<any> {
    this.logger.log('Attempting OTP verification', {
      context: AuthController.name,
      phone: dto.phone,
    });
    return this.auth.verifyOtp(dto);
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshDto): Promise<any> {
    this.logger.log('Refreshing access token', {
      context: AuthController.name,
      refreshTokenPresent: Boolean(dto.refreshToken),
    });
    return this.auth.refreshToken(dto.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(
    @Req() req: AuthenticatedRequest,
  ): Promise<{ user: UserProfileDto }> {
    this.logger.log('Fetching authenticated user profile', {
      context: AuthController.name,
      userId: req.user.sub,
    });
    const user = await this.auth.getUserProfile(req.user.sub);
    return { user };
  }

  @Post('complete-profile')
  @UseGuards(JwtAuthGuard)
  async completeProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CompleteProfileDto,
  ): Promise<any> {
    this.logger.log('Completing user profile', {
      context: AuthController.name,
      userId: req.user.sub,
    });
    const user = await this.auth.completeProfile(req.user.sub, dto);
    return { user };
  }
}
