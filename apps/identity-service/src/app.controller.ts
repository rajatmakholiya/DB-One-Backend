import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { AppLoggerService } from 'common';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly logger: AppLoggerService,
  ) {}

  @Get()
  getHello(): string {
    this.logger.log('Handling root request', { context: AppController.name });
    return this.appService.getHello();
  }

  @Get('health') ok() {
    this.logger.log('Health check requested', { context: AppController.name });
    return { ok: true, service: 'identity' };
  }
}
