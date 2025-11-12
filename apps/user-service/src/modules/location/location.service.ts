import { Injectable } from "@nestjs/common";
import { UpdateLocationDto } from "./dto/update-location.dto.js";
import { PrismaService } from "common/prisma/prisma.service.js";

@Injectable()
export class LocationService {
  constructor(private prisma: PrismaService) {}

  async update(userId: string, dto: UpdateLocationDto) {
    await this.prisma.userLocation.updateMany({
      where: { userId, isCurrent: true },
      data: { isCurrent: false },
    });
    const loc = await this.prisma.userLocation.create({
      data: { userId, isCurrent: true, recordedAt: new Date(), ...dto },
    });
    return { userId, location: loc };
  }

  async current(userId: string) {
    const loc = await this.prisma.userLocation.findFirst({
      where: { userId, isCurrent: true },
      orderBy: { recordedAt: "desc" },
    });
    return { userId, location: loc };
  }

  async history(userId: string, limit = 50) {
    const items = await this.prisma.userLocation.findMany({
      where: { userId },
      orderBy: { recordedAt: "desc" },
      take: limit,
    });
    return { userId, history: items };
  }
}
