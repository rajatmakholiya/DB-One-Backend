#!/usr/bin/env bash
set -euo pipefail

SERVICE_ROOT="apps/user-service"

echo ">> Creating ${SERVICE_ROOT} ..."

# Explicit directory creation (no brace expansion)
mkdir -p "${SERVICE_ROOT}/src/modules/profile/dto"
mkdir -p "${SERVICE_ROOT}/src/modules/preferences/dto"
mkdir -p "${SERVICE_ROOT}/src/modules/address/dto"
mkdir -p "${SERVICE_ROOT}/src/modules/location/dto"
mkdir -p "${SERVICE_ROOT}/src/modules/metadata/dto"
mkdir -p "${SERVICE_ROOT}/src/modules/activity/dto"
mkdir -p "${SERVICE_ROOT}/src/common/guards"
mkdir -p "${SERVICE_ROOT}/src/common/prisma"
mkdir -p "${SERVICE_ROOT}/prisma"

########################################
# package.json
########################################
cat > "${SERVICE_ROOT}/package.json" <<'JSON'
{
  "name": "@apps/user-service",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nest start --watch",
    "start": "node dist/main.js",
    "build": "nest build",
    "lint": "eslint \"src/**/*.ts\"",
    "prisma:generate": "prisma generate --schema=./prisma/schema.prisma",
    "prisma:migrate": "prisma migrate dev --schema=./prisma/schema.prisma",
    "prisma:studio": "prisma studio --schema=./prisma/schema.prisma"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1",
    "@prisma/client": "^5.18.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.2",
    "@nestjs/schematics": "^10.1.2",
    "@nestjs/testing": "^10.0.0",
    "prisma": "^5.18.0",
    "typescript": "^5.6.3",
    "ts-node": "^10.9.2",
    "eslint": "^8.57.0",
    "@types/node": "^20.11.30"
  }
}
JSON

########################################
# tsconfig.json
########################################
cat > "${SERVICE_ROOT}/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "target": "ES2022",
    "lib": ["ES2022"],
    "declaration": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "esModuleInterop": true,
    "importHelpers": false,
    "incremental": true,
    "skipLibCheck": true,
    "strict": true,
    "rootDir": "src",
    "outDir": "dist",
    "types": ["node"],
    "baseUrl": "."
  },
  "include": ["src/**/*.ts"]
}
JSON

########################################
# nest-cli.json
########################################
cat > "${SERVICE_ROOT}/nest-cli.json" <<'JSON'
{
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
JSON

########################################
# .env.example
########################################
cat > "${SERVICE_ROOT}/.env.example" <<'ENV'
PORT=3005
DATABASE_URL=postgresql://user:password@localhost:5432/devbhoomi_user_service
DISABLE_AUTH=true
KYC_SERVICE_URL=http://localhost:3007
ENV

########################################
# Dockerfile
########################################
cat > "${SERVICE_ROOT}/Dockerfile" <<'DOCKER'
# -------- build --------
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* .npmrc* ./
RUN --mount=type=cache,target=/root/.npm npm ci || npm install
COPY . .
RUN npm run prisma:generate && npm run build

# -------- run --------
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
CMD ["node", "dist/main.js"]
DOCKER

########################################
# .gitignore
########################################
cat > "${SERVICE_ROOT}/.gitignore" <<'GIT'
dist
node_modules
.env
.prisma
GIT

########################################
# Prisma schema
########################################
cat > "${SERVICE_ROOT}/prisma/schema.prisma" <<'PRISMA'
generator client {
  provider = "prisma-client-js"
  binaryTargets = ["native", "linux-musl"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

/* ---------- User Profile ---------- */
model UserProfile {
  id            String    @id @default(uuid()) @db.Uuid
  userId        String    @db.Uuid
  tenantId      String
  name          String?
  displayName   String?
  bio           String?
  avatarFileId  String?
  gender        String?
  dob           DateTime?
  countryCode   String?
  phoneVerified Boolean   @default(false)
  emailVerified Boolean   @default(false)
  lastActiveAt  DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([userId])
}

/* ---------- Preferences ---------- */
model UserPreference {
  id                 String   @id @default(uuid()) @db.Uuid
  userId             String   @db.Uuid
  language           String?  @default("en")
  theme              String?  @default("system")
  pushNotifications  Boolean  @default(true)
  emailNotifications Boolean  @default(true)
  locationAccess     Boolean  @default(false)
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  @@index([userId])
}

/* ---------- Activity ---------- */
model UserActivity {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String   @db.Uuid
  event      String
  meta       Json?
  ipAddress  String?
  deviceType String?
  createdAt  DateTime @default(now())

  @@index([userId])
}

/* ---------- Addresses (multiple) ---------- */
model UserAddress {
  id           String   @id @default(uuid()) @db.Uuid
  userId       String   @db.Uuid
  label        String?
  addressLine1 String
  addressLine2 String?
  city         String
  state        String
  country      String
  postalCode   String?
  latitude     Float?
  longitude    Float?
  isDefault    Boolean  @default(false)
  isPrimary    Boolean  @default(false)
  type         String?  // home | work | shop | other
  visibility   String?  // private | public
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId])
  @@index([latitude, longitude])
}

/* ---------- Live & historical location ---------- */
model UserLocation {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String   @db.Uuid
  latitude   Float
  longitude  Float
  accuracy   Float?
  speed      Float?
  heading    Float?
  source     String?  // gps | network
  recordedAt DateTime @default(now())
  isCurrent  Boolean  @default(true)
  createdAt  DateTime @default(now())

  @@index([userId])
  @@index([latitude, longitude])
}

/* ---------- Extensible key-values ---------- */
model UserMetadata {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @db.Uuid
  key       String
  value     Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, key])
}
PRISMA

########################################
# src/main.ts
########################################
cat > "${SERVICE_ROOT}/src/main.ts" <<'TS'
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = process.env.PORT ? Number(process.env.PORT) : 3005;
  await app.listen(port);
  console.log(`[user-service] listening on :${port}`);
}
bootstrap();
TS

########################################
# src/app.module.ts
########################################
cat > "${SERVICE_ROOT}/src/app.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { PrismaService } from './common/prisma/prisma.service';
import { ProfileModule } from './modules/profile/profile.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
import { AddressModule } from './modules/address/address.module';
import { LocationModule } from './modules/location/location.module';
import { MetadataModule } from './modules/metadata/metadata.module';
import { ActivityModule } from './modules/activity/activity.module';

@Module({
  imports: [
    ProfileModule,
    PreferencesModule,
    AddressModule,
    LocationModule,
    MetadataModule,
    ActivityModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}
TS

########################################
# common/prisma.service.ts
########################################
cat > "${SERVICE_ROOT}/src/common/prisma/prisma.service.ts" <<'TS'
import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
  async enableShutdownHooks(app: INestApplication) {
    this.$on('beforeExit', async () => {
      await app.close();
    });
  }
}
TS

########################################
# common/guards/optional-jwt.guard.ts (placeholder to keep endpoints working)
########################################
cat > "${SERVICE_ROOT}/src/common/guards/optional-jwt.guard.ts" <<'TS'
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

/**
 * Placeholder guard for scaffolding.
 * Replace with your shared JwtAuthGuard from identity-service libs.
 * For now:
 * - if DISABLE_AUTH=true -> allow all
 * - else expects X-User-Id header (uuid as string) as req.user.sub
 */
@Injectable()
export class OptionalJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (process.env.DISABLE_AUTH === 'true') {
      req.user = req.user || { sub: '00000000-0000-0000-0000-000000000000', tenantId: 'default-tenant' };
      return true;
    }
    const userId = req.header('x-user-id');
    if (userId) {
      req.user = { sub: userId, tenantId: req.header('x-tenant-id') || 'default-tenant' };
      return true;
    }
    return false;
  }
}
TS

########################################
# MODULE: Profile
########################################
cat > "${SERVICE_ROOT}/src/modules/profile/dto/update-profile.dto.ts" <<'TS'
import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() avatarFileId?: string; // from File Service
  @IsOptional() @IsString() gender?: string;
  @IsOptional() @IsDateString() dob?: string;
  @IsOptional() @IsString() countryCode?: string;
}
TS

cat > "${SERVICE_ROOT}/src/modules/profile/profile.controller.ts" <<'TS'
import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users')
@UseGuards(OptionalJwtGuard)
export class ProfileController {
  constructor(private svc: ProfileService) {}

  @Get('me')
  async me(@Req() req: any) {
    return this.svc.me(req.user.sub, req.user.tenantId);
  }

  @Patch('profile')
  async update(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.svc.updateProfile(req.user.sub, req.user.tenantId, dto);
  }

  @Get('public/:id')
  async publicView(@Req() req: any) {
    // TODO: sanitize fields for public profiles if needed
    return this.svc.me(req.params.id, 'public');
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/profile/profile.service.ts" <<'TS'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async me(userId: string, tenantId: string) {
    const [profile, prefs, location] = await Promise.all([
      this.prisma.userProfile.findFirst({ where: { userId } }),
      this.prisma.userPreference.findFirst({ where: { userId } }),
      this.prisma.userLocation.findFirst({ where: { userId, isCurrent: true }, orderBy: { recordedAt: 'desc' } }),
    ]);
    return { userId, tenantId, profile, preferences: prefs, location };
  }

  async updateProfile(userId: string, tenantId: string, dto: UpdateProfileDto) {
    const up = await this.prisma.userProfile.upsert({
      where: { userId },
      update: { ...dto },
      create: { userId, tenantId, ...dto },
    });
    return { userId, tenantId, profile: up };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/profile/profile.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, PrismaService],
  exports: [ProfileService]
})
export class ProfileModule {}
TS

########################################
# MODULE: Preferences
########################################
cat > "${SERVICE_ROOT}/src/modules/preferences/dto/update-preferences.dto.ts" <<'TS'
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdatePreferencesDto {
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsBoolean() pushNotifications?: boolean;
  @IsOptional() @IsBoolean() emailNotifications?: boolean;
  @IsOptional() @IsBoolean() locationAccess?: boolean;
}
TS

cat > "${SERVICE_ROOT}/src/modules/preferences/preferences.controller.ts" <<'TS'
import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { PreferencesService } from './preferences.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users/preferences')
@UseGuards(OptionalJwtGuard)
export class PreferencesController {
  constructor(private svc: PreferencesService) {}

  @Get()
  async get(@Req() req: any) {
    return this.svc.get(req.user.sub);
  }

  @Patch()
  async update(@Req() req: any, @Body() dto: UpdatePreferencesDto) {
    return this.svc.update(req.user.sub, dto);
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/preferences/preferences.service.ts" <<'TS'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class PreferencesService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string) {
    const prefs = await this.prisma.userPreference.findFirst({ where: { userId } });
    return { userId, preferences: prefs };
    }

  async update(userId: string, dto: UpdatePreferencesDto) {
    const prefs = await this.prisma.userPreference.upsert({
      where: { userId },
      update: { ...dto },
      create: { userId, ...dto },
    });
    return { userId, preferences: prefs };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/preferences/preferences.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [PreferencesController],
  providers: [PreferencesService, PrismaService],
})
export class PreferencesModule {}
TS

########################################
# MODULE: Address
########################################
cat > "${SERVICE_ROOT}/src/modules/address/dto/create-address.dto.ts" <<'TS'
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateAddressDto {
  @IsOptional() @IsString() label?: string;
  @IsString() addressLine1!: string;
  @IsOptional() @IsString() addressLine2?: string;
  @IsString() city!: string;
  @IsString() state!: string;
  @IsString() country!: string;
  @IsOptional() @IsString() postalCode?: string;
  @IsOptional() @IsNumber() latitude?: number;
  @IsOptional() @IsNumber() longitude?: number;
  @IsOptional() @IsBoolean() isDefault?: boolean;
  @IsOptional() @IsBoolean() isPrimary?: boolean;
  @IsOptional() @IsString() type?: string;       // home | work | shop
  @IsOptional() @IsString() visibility?: string; // private | public
}
TS

cat > "${SERVICE_ROOT}/src/modules/address/dto/update-address.dto.ts" <<'TS'
import { PartialType } from '@nestjs/mapped-types';
import { CreateAddressDto } from './create-address.dto';
export class UpdateAddressDto extends PartialType(CreateAddressDto) {}
TS

cat > "${SERVICE_ROOT}/src/modules/address/address.controller.ts" <<'TS'
import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users/addresses')
@UseGuards(OptionalJwtGuard)
export class AddressController {
  constructor(private svc: AddressService) {}

  @Get()
  async list(@Req() req: any) { return this.svc.list(req.user.sub); }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateAddressDto) {
    return this.svc.create(req.user.sub, dto);
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateAddressDto) {
    return this.svc.update(req.user.sub, id, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.svc.remove(req.user.sub, id);
  }

  @Patch(':id/default')
  async setDefault(@Req() req: any, @Param('id') id: string) {
    return this.svc.setDefault(req.user.sub, id);
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/address/address.service.ts" <<'TS'
import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const items = await this.prisma.userAddress.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }});
    return { userId, addresses: items };
  }

  async create(userId: string, dto: CreateAddressDto) {
    if (dto.isDefault) {
      await this.prisma.userAddress.updateMany({ where: { userId }, data: { isDefault: false }});
    }
    const created = await this.prisma.userAddress.create({ data: { userId, ...dto }});
    return { address: created };
  }

  async update(userId: string, id: string, dto: UpdateAddressDto) {
    const existing = await this.prisma.userAddress.findUnique({ where: { id }});
    if (!existing) throw new NotFoundException('Address not found');
    if (existing.userId !== userId) throw new ForbiddenException();

    if (dto.isDefault) {
      await this.prisma.userAddress.updateMany({ where: { userId }, data: { isDefault: false }});
    }
    const updated = await this.prisma.userAddress.update({ where: { id }, data: dto });
    return { address: updated };
  }

  async remove(userId: string, id: string) {
    const existing = await this.prisma.userAddress.findUnique({ where: { id }});
    if (!existing) throw new NotFoundException();
    if (existing.userId !== userId) throw new ForbiddenException();
    await this.prisma.userAddress.delete({ where: { id }});
    return { ok: true };
  }

  async setDefault(userId: string, id: string) {
    const existing = await this.prisma.userAddress.findUnique({ where: { id }});
    if (!existing) throw new NotFoundException();
    if (existing.userId !== userId) throw new ForbiddenException();
    await this.prisma.userAddress.updateMany({ where: { userId }, data: { isDefault: false }});
    const updated = await this.prisma.userAddress.update({ where: { id }, data: { isDefault: true }});
    return { address: updated };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/address/address.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { AddressController } from './address.controller';
import { AddressService } from './address.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [AddressController],
  providers: [AddressService, PrismaService],
})
export class AddressModule {}
TS

########################################
# MODULE: Location
########################################
cat > "${SERVICE_ROOT}/src/modules/location/dto/update-location.dto.ts" <<'TS'
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateLocationDto {
  @IsNumber() latitude!: number;
  @IsNumber() longitude!: number;
  @IsOptional() @IsNumber() accuracy?: number;
  @IsOptional() @IsNumber() speed?: number;
  @IsOptional() @IsNumber() heading?: number;
  @IsOptional() @IsString() source?: string; // gps | network
}
TS

cat > "${SERVICE_ROOT}/src/modules/location/location.controller.ts" <<'TS'
import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { LocationService } from './location.service';
import { UpdateLocationDto } from './dto/update-location.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users/location')
@UseGuards(OptionalJwtGuard)
export class LocationController {
  constructor(private svc: LocationService) {}

  @Post()
  async update(@Req() req: any, @Body() dto: UpdateLocationDto) {
    return this.svc.update(req.user.sub, dto);
  }

  @Get()
  async current(@Req() req: any) {
    return this.svc.current(req.user.sub);
  }

  @Get('history')
  async history(@Req() req: any) {
    return this.svc.history(req.user.sub, 50);
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/location/location.service.ts" <<'TS'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationService {
  constructor(private prisma: PrismaService) {}

  async update(userId: string, dto: UpdateLocationDto) {
    await this.prisma.userLocation.updateMany({ where: { userId, isCurrent: true }, data: { isCurrent: false }});
    const loc = await this.prisma.userLocation.create({ data: { userId, isCurrent: true, recordedAt: new Date(), ...dto }});
    return { userId, location: loc };
  }

  async current(userId: string) {
    const loc = await this.prisma.userLocation.findFirst({ where: { userId, isCurrent: true }, orderBy: { recordedAt: 'desc' }});
    return { userId, location: loc };
  }

  async history(userId: string, limit = 50) {
    const items = await this.prisma.userLocation.findMany({
      where: { userId }, orderBy: { recordedAt: 'desc' }, take: limit
    });
    return { userId, history: items };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/location/location.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { LocationController } from './location.controller';
import { LocationService } from './location.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [LocationController],
  providers: [LocationService, PrismaService],
})
export class LocationModule {}
TS

########################################
# MODULE: Metadata
########################################
cat > "${SERVICE_ROOT}/src/modules/metadata/dto/upsert-meta.dto.ts" <<'TS'
import { IsString } from 'class-validator';

export class UpsertMetaDto {
  @IsString() key!: string;
  value!: any;
}
TS

cat > "${SERVICE_ROOT}/src/modules/metadata/metadata.controller.ts" <<'TS'
import { Controller, Get, Patch, Body, Query, UseGuards, Req } from '@nestjs/common';
import { MetadataService } from './metadata.service';
import { UpsertMetaDto } from './dto/upsert-meta.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users/meta')
@UseGuards(OptionalJwtGuard)
export class MetadataController {
  constructor(private svc: MetadataService) {}

  @Get()
  async get(@Req() req: any, @Query('key') key: string) {
    return this.svc.get(req.user.sub, key);
  }

  @Patch()
  async upsert(@Req() req: any, @Body() dto: UpsertMetaDto) {
    return this.svc.upsert(req.user.sub, dto);
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/metadata/metadata.service.ts" <<'TS'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpsertMetaDto } from './dto/upsert-meta.dto';

@Injectable()
export class MetadataService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string, key?: string) {
    if (!key) {
      const all = await this.prisma.userMetadata.findMany({ where: { userId }});
      return { userId, meta: all };
    }
    const one = await this.prisma.userMetadata.findUnique({ where: { userId_key: { userId, key } }});
    return { userId, key, value: one?.value ?? null };
  }

  async upsert(userId: string, dto: UpsertMetaDto) {
    const saved = await this.prisma.userMetadata.upsert({
      where: { userId_key: { userId, key: dto.key }},
      update: { value: dto.value },
      create: { userId, key: dto.key, value: dto.value }
    });
    return { userId, meta: saved };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/metadata/metadata.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { MetadataController } from './metadata.controller';
import { MetadataService } from './metadata.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [MetadataController],
  providers: [MetadataService, PrismaService],
})
export class MetadataModule {}
TS

########################################
# MODULE: Activity
########################################
cat > "${SERVICE_ROOT}/src/modules/activity/dto/log-activity.dto.ts" <<'TS'
import { IsOptional, IsString } from 'class-validator';

export class LogActivityDto {
  @IsString() event!: string;
  @IsOptional() meta?: any;
  @IsOptional() @IsString() ipAddress?: string;
  @IsOptional() @IsString() deviceType?: string;
}
TS

cat > "${SERVICE_ROOT}/src/modules/activity/activity.controller.ts" <<'TS'
import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { LogActivityDto } from './dto/log-activity.dto';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Controller('users/activity')
@UseGuards(OptionalJwtGuard)
export class ActivityController {
  constructor(private svc: ActivityService) {}

  @Post()
  async log(@Req() req: any, @Body() dto: LogActivityDto) {
    return this.svc.log(req.user.sub, dto);
  }

  @Get()
  async list(@Req() req: any) {
    return this.svc.list(req.user.sub);
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/activity/activity.service.ts" <<'TS'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { LogActivityDto } from './dto/log-activity.dto';

@Injectable()
export class ActivityService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, dto: LogActivityDto) {
    const saved = await this.prisma.userActivity.create({
      data: { userId, ...dto }
    });
    return { userId, activity: saved };
  }

  async list(userId: string) {
    const items = await this.prisma.userActivity.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 100
    });
    return { userId, activity: items };
  }
}
TS

cat > "${SERVICE_ROOT}/src/modules/activity/activity.module.ts" <<'TS'
import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { PrismaService } from '../../common/prisma/prisma.service';

@Module({
  controllers: [ActivityController],
  providers: [ActivityService, PrismaService],
})
export class ActivityModule {}
TS

echo ">> User Service template created at ${SERVICE_ROOT}"
echo "----------------------------------------------------"
echo "Next:"
echo "  cd ${SERVICE_ROOT}"
echo "  npm i"
echo "  cp .env.example .env"
echo "  npm run prisma:generate && npm run prisma:migrate"
echo "  npm run dev"
