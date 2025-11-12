import { Injectable } from "@nestjs/common";
import { PrismaService } from "common/prisma/prisma.service.js";
import { LogActivityDto } from "./dto/log-activity.dto.js";

@Injectable()
export class ActivityService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, dto: LogActivityDto) {
    const saved = await this.prisma.userActivity.create({
      data: { userId, ...dto },
    });
    return { userId, activity: saved };
  }

  async list(userId: string) {
    const items = await this.prisma.userActivity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { userId, activity: items };
  }
}
