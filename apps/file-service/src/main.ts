import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppValidationPipe } from './common/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('v1');
  app.useGlobalPipes(AppValidationPipe);
  const port = process.env.PORT || 3002;
  await app.listen(port);
  console.log(`🚀 File Service running on http://localhost:${port}/v1`);
}
bootstrap();
