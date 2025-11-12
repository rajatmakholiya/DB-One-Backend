import { Module } from "@nestjs/common";
import { AddressController } from "./address.controller.js";
import { PrismaService } from "../../common/prisma/prisma.service.js";
import { AddressService } from "./address.service.js";

@Module({
  controllers: [AddressController],
  providers: [AddressService, PrismaService],
})
export class AddressModule {}
