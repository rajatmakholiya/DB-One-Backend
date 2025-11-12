import { Injectable } from '@nestjs/common';
import { AppLoggerService } from 'common';

@Injectable()
export class AppService {
  constructor(private readonly logger: AppLoggerService) {}

  getHello(): string {
    this.logger.log('Responding with hello message', {
      context: AppService.name,
    });
    return 'Hello World!';
  }
}
