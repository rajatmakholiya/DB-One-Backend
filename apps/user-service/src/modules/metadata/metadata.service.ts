import { Injectable } from "@nestjs/common";
import { PrismaService } from "common/prisma/prisma.service.js";
import { UpsertMetaDto } from "./dto/upsert-meta.dto.js";

@Injectable()
export class MetadataService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string, key?: string) {
    if (!key) {
      const all = await this.prisma.userMetadata.findMany({
        where: { userId },
      });
      return { userId, meta: all };
    }
    const one = await this.prisma.userMetadata.findUnique({
      where: { userId_key: { userId, key } },
    });
    return { userId, key, value: one?.value ?? null };
  }

  async upsert(userId: string, dto: UpsertMetaDto) {
    const saved = await this.prisma.userMetadata.upsert({
      where: { userId_key: { userId, key: dto.key } },
      update: { value: dto.value },
      create: { userId, key: dto.key, value: dto.value },
    });
    return { userId, meta: saved };
  }
}
