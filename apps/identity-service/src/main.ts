import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`🚀 Identity Service is running on: http://localhost:${port}/v1`);
}
bootstrap().catch((error) => {
  console.error('Failed to bootstrap the Identity Service', error);
  process.exitCode = 1;
});
