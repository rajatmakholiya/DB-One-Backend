import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "common/prisma/prisma.service.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  /**
   * Fetch user profile summary: profile, preferences, and last location.
   */
  async me(identityUserId: string, tenantId: string) {
    const [profile, prefs, location] = await Promise.all([
      this.prisma.userProfile.findFirst({
        where: { identityUserId },
      }),
      this.prisma.userPreference.findMany({
        where: { user: { identityUserId } },
      }),
      this.prisma.userLocation.findFirst({
        where: { user: { identityUserId }, isCurrent: true },
        orderBy: { detectedAt: "desc" },
      }),
    ]);

    if (!profile) throw new NotFoundException("User profile not found");

    return {
      userId: identityUserId,
      tenantId,
      profile,
      preferences: prefs,
      location,
    };
  }

  /**
   * Create or update a user profile.
   */
  async updateProfile(
    identityUserId: string,
    tenantId: string,
    dto: UpdateProfileDto
  ) {
    const existing = await this.prisma.userProfile.findFirst({
      where: { identityUserId },
    });

    let up;
    if (existing) {
      up = await this.prisma.userProfile.update({
        where: { id: existing.id },
        data: { ...dto },
      });
    } else {
      up = await this.prisma.userProfile.create({
        data: { identityUserId, tenantId, ...dto },
      });
    }

    return {
      userId: identityUserId,
      tenantId,
      profile: up,
    };
  }
}
