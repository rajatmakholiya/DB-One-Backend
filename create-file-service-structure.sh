#!/bin/bash

# Stop on first error
set -e

# Base directory
SERVICE_PATH="apps/file-service"

echo "📦 Creating File Service folder structure at $SERVICE_PATH ..."

# Create main folders
mkdir -p $SERVICE_PATH/{src/{common,auth,files/dto},prisma}
touch $SERVICE_PATH/.env.example

# Create core files
cat > $SERVICE_PATH/prisma/schema.prisma <<'EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model File {
  id          String   @id @default(uuid())
  tenantId    String
  ownerType   String
  ownerId     String
  category    String
  mimeType    String
  size        Int
  url         String
  s3Key       String   @unique
  meta        Json?
  createdBy   String?
  createdAt   DateTime @default(now())
  deletedAt   DateTime?
}
EOF

# Create env example
cat > $SERVICE_PATH/.env.example <<'EOF'
PORT=3002
NODE_ENV=development
DATABASE_URL=postgresql://dev:dev@localhost:5432/dev
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
AWS_S3_BUCKET=devbhoomi-files
AWS_CDN_BASE=https://devbhoomi-files.s3.amazonaws.com
JWT_SECRET=supersecret
MAX_UPLOAD_MB=20
ALLOWED_MIME=image/png,image/jpeg,application/pdf
NATS_URL=nats://localhost:4222
EOF

# Create base TypeScript files
cat > $SERVICE_PATH/src/main.ts <<'EOF'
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
EOF

cat > $SERVICE_PATH/src/app.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FilesModule } from './files/files.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), FilesModule],
})
export class AppModule {}
EOF

# Common utilities
cat > $SERVICE_PATH/src/common/prisma.service.ts <<'EOF'
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() { await this.$connect(); }
  async onModuleDestroy() { await this.$disconnect(); }
}
EOF

cat > $SERVICE_PATH/src/common/validation.pipe.ts <<'EOF'
import { ValidationPipe } from '@nestjs/common';
export const AppValidationPipe = new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true });
EOF

cat > $SERVICE_PATH/src/common/nats.client.ts <<'EOF'
import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, NatsConnection, StringCodec } from 'nats';
@Injectable()
export class NatsClient implements OnModuleInit {
  private nc!: NatsConnection; private sc = StringCodec();
  async onModuleInit() { this.nc = await connect({ servers: process.env.NATS_URL }); }
  async publish(subject: string, data: any) { await this.nc.publish(subject, this.sc.encode(JSON.stringify(data))); }
}
EOF

# Auth
mkdir -p $SERVICE_PATH/src/auth
cat > $SERVICE_PATH/src/auth/jwt.strategy.ts <<'EOF'
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    });
  }
  async validate(payload: any) {
    return { userId: payload.sub, tenantId: payload.tenantId, orgId: payload.orgId, roles: payload.roles || [] };
  }
}
EOF

cat > $SERVICE_PATH/src/auth/jwt.guard.ts <<'EOF'
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
@Injectable() export class JwtAuthGuard extends AuthGuard('jwt') {}
EOF

# Files module
cat > $SERVICE_PATH/src/files/s3.client.ts <<'EOF'
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const REGION = process.env.AWS_REGION!;
const BUCKET = process.env.AWS_S3_BUCKET!;

export const s3 = new S3Client({ region: REGION });

export async function getPresignedPutUrl(Key: string, ContentType: string, expiresIn = 300) {
  const cmd = new PutObjectCommand({ Bucket: BUCKET, Key, ContentType });
  return getSignedUrl(s3, cmd, { expiresIn });
}

export async function deleteObject(Key: string) {
  const cmd = new DeleteObjectCommand({ Bucket: BUCKET, Key });
  return s3.send(cmd);
}
EOF

cat > $SERVICE_PATH/src/files/files.module.ts <<'EOF'
import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { PrismaService } from '../common/prisma.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { NatsClient } from '../common/nats.client';

@Module({
  controllers: [FilesController],
  providers: [FilesService, PrismaService, JwtStrategy, NatsClient],
  exports: [FilesService]
})
export class FilesModule {}
EOF

# Final message
echo "✅ File Service structure created successfully at: $SERVICE_PATH"
