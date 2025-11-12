import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../common/prisma.service";
import {
  getPresignedPutUrl,
  deleteObject,
  uploadBufferToS3,
  getSignedGetUrl,
} from "./s3.client";
import * as crypto from "crypto";
import { NatsClient } from "../common/nats.client";
import { CreatePresignDto } from "./dto/create-presign.dto";
import { CompleteUploadDto } from "./dto/complete-upload.dto";
import { QueryFilesDto } from "./dto/query-files.dto";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
const ALLOWED = (process.env.ALLOWED_MIME || "").split(",").filter(Boolean);
const MAX_MB = Number(process.env.MAX_UPLOAD_MB || 20);

@Injectable()
export class FilesService {
  constructor(private prisma: PrismaService, private nats?: NatsClient) {}

  private buildKey(dto: CreatePresignDto, visibility: "public" | "private") {
    const ext = dto.mimeType.split("/")[1] || "bin";
    const date = new Date().toISOString().slice(0, 10);
    const rand = crypto.randomUUID();
    // store under visibility folder in same bucket
    return `${visibility}/${dto.ownerType}/${dto.ownerId}/${dto.category}/${date}/${rand}.${ext}`;
  }

  async createPresigned(dto: CreatePresignDto, actorId?: string) {
    const visibility: "public" | "private" = dto.visibility ?? "private";

    if (ALLOWED.length && !ALLOWED.includes(dto.mimeType)) {
      throw new BadRequestException(`Mime type not allowed`);
    }
    if (dto.size && dto.size > MAX_MB * 1024 * 1024) {
      throw new BadRequestException(`File too large (> ${MAX_MB}MB)`);
    }

    const s3Key = this.buildKey(dto, visibility);
    const uploadUrl = await getPresignedPutUrl(s3Key, dto.mimeType, visibility);

    const temp = await this.prisma.file.create({
      data: {
        tenantId: "default-tenant",
        ownerType: dto.ownerType,
        ownerId: dto.ownerId,
        category: dto.category,
        mimeType: dto.mimeType,
        size: dto.size ?? 0,
        visibility,
        url: `${process.env.AWS_CDN_BASE}/${s3Key}`,
        s3Key,
        createdBy: actorId,
        meta: dto.fileName ? { fileName: dto.fileName } : undefined,
      },
    });

    return { uploadUrl, fileId: temp.id, s3Key, url: temp.url };
  }

  async uploadFile(file: Express.Multer.File, body: any, user?: any) {
    if (!file) throw new BadRequestException("File is missing");

    const mimeType = file.mimetype;
    const visibility: "public" | "private" = body.visibility ?? "private";

    if (file.size > MAX_MB * 1024 * 1024) {
      throw new BadRequestException(`File too large (> ${MAX_MB}MB)`);
    }

    // Build key structure
    const s3Key = `${visibility}/uploads/${crypto.randomUUID()}-${
      file.originalname
    }`;
    const s3Url = await uploadBufferToS3(
      file.buffer,
      s3Key,
      mimeType,
      visibility
    );

    // Automatically resolve context
    const tenantId = user?.tenantId ?? "default-tenant";
    const ownerId = user?.userId ?? body.ownerId ?? null;
    const ownerType = user?.role ?? body.ownerType ?? "USER";
    const category = body.category ?? "GENERAL";

    const record = await this.prisma.file.create({
      data: {
        tenantId,
        ownerType,
        ownerId,
        category,
        mimeType,
        size: file.size,
        s3Key,
        url: s3Url,
        visibility,
        createdBy: user?.userId,
        meta: {
          originalName: file.originalname,
          uploadedBy: user?.userId ?? "",
        },
      },
    });

    // Optional NATS event for async processing
    if (this.nats) {
      await this.nats.publish("files.uploaded.v1", {
        fileId: record.id,
        s3Key: record.s3Key,
        ownerId: record.ownerId,
        tenantId: record.tenantId,
        ownerType: record.ownerType,
        category: record.category,
        visibility: record.visibility,
      });
    }

    return record;
  }

  async completeUpload(fileId: string, body: CompleteUploadDto) {
    const file = await this.prisma.file.update({
      where: { id: fileId },
      data: { url: body.url, meta: body.meta ?? undefined },
    });
    if (this.nats)
      await this.nats.publish("files.uploaded.v1", {
        fileId: file.id,
        s3Key: file.s3Key,
        ownerId: file.ownerId,
        ownerType: file.ownerType,
        category: file.category,
      });
    return file;
  }

  async list(query: QueryFilesDto, user?: any) {
    const where: any = { deletedAt: null };

    // Automatically apply tenant + owner filters
    if (user) {
      where.tenantId = user.tenantId ?? "default-tenant";
      where.ownerId = user.userId;
    }

    // Allow optional filters (category, visibility, etc.)
    if (query.category) where.category = query.category;
    if (query.visibility) where.visibility = query.visibility;
    if (query.ownerType) where.ownerType = query.ownerType;

    return this.prisma.file.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  }

  async delete(id: string) {
    const f = await this.prisma.file.findUnique({ where: { id } });
    if (!f || f.deletedAt) return { ok: true };
    await deleteObject(f.s3Key);
    const upd = await this.prisma.file.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    if (this.nats)
      await this.nats.publish("files.deleted.v1", {
        fileId: id,
        s3Key: f.s3Key,
      });
    return upd;
  }

  async getSignedViewUrl(fileId: string, user: any) {
    const file = await this.prisma.file.findUnique({ where: { id: fileId } });
    if (!file) throw new NotFoundException("File not found");
    if (file.deletedAt) throw new ForbiddenException("File deleted");

    // Authorization
    // if (
    //   file.visibility === "private" &&
    //   file.ownerId !== user.userId &&
    //   user.role !== "ADMIN"
    // ) {
    //   throw new ForbiddenException("Access denied");
    // }

    if (file.visibility === "public") {
      return { url: file.url };
    }

    // Generate signed GET URL for private file
    const signedUrl = await getSignedGetUrl(file.s3Key);
    return { url: signedUrl };
  }
}
