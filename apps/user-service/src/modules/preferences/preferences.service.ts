import { Injectable } from "@nestjs/common";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto.js";
import { PrismaService } from "common/prisma/prisma.service.js";

@Injectable()
export class PreferencesService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string) {
    const prefs = await this.prisma.userPreference.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
    return { userId, preferences: prefs };
  }

  async update(userId: string, dto: UpdatePreferencesDto) {
    // dto = { key: "language", value: "en" }
    const { key, value } = dto;

    const prefs = await this.prisma.userPreference.upsert({
      where: {
        userId_key: { userId, key }, // ✅ compound unique identifier
      },
      update: { value },
      create: { userId, key, value },
    });

    return { userId, preferences: prefs };
  }
}
