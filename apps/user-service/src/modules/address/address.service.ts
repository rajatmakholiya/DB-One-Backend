import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { CreateAddressDto } from "./dto/create-address.dto.js";
import { UpdateAddressDto } from "./dto/update-address.dto.js";
import { PrismaService } from "common/prisma/prisma.service.js";

@Injectable()
export class AddressService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const items = await this.prisma.userAddress.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return { userId, addresses: items };
  }

  async create(userId: string, dto: CreateAddressDto) {
    if (dto.isDefault) {
      await this.prisma.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    const created = await this.prisma.userAddress.create({
      data: { userId, ...dto },
    });
    return { address: created };
  }

  async update(userId: string, id: string, dto: UpdateAddressDto) {
    const existing = await this.prisma.userAddress.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException("Address not found");
    if (existing.userId !== userId) throw new ForbiddenException();

    if (dto.isDefault) {
      await this.prisma.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    const updated = await this.prisma.userAddress.update({
      where: { id },
      data: dto,
    });
    return { address: updated };
  }

  async remove(userId: string, id: string) {
    const existing = await this.prisma.userAddress.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException();
    if (existing.userId !== userId) throw new ForbiddenException();
    await this.prisma.userAddress.delete({ where: { id } });
    return { ok: true };
  }

  async setDefault(userId: string, id: string) {
    const existing = await this.prisma.userAddress.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException();
    if (existing.userId !== userId) throw new ForbiddenException();
    await this.prisma.userAddress.updateMany({
      where: { userId },
      data: { isDefault: false },
    });
    const updated = await this.prisma.userAddress.update({
      where: { id },
      data: { isDefault: true },
    });
    return { address: updated };
  }
}
