import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FilesService } from "./files.service";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { CreatePresignDto } from "./dto/create-presign.dto";
import { CompleteUploadDto } from "./dto/complete-upload.dto";
import { QueryFilesDto } from "./dto/query-files.dto";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller("files")
@UseGuards(JwtAuthGuard)
export class FilesController {
  constructor(private svc: FilesService) {}

  // Generate presigned URL (supports private/public uploads)
  @Post("presign")
  createPresign(@Body() dto: CreatePresignDto, @Req() req: any) {
    return this.svc.createPresigned(dto, req.user?.userId);
  }

  // Direct file upload (non-presigned path)
  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @Req() req: any
  ) {
    return this.svc.uploadFile(file, body, req.user);
  }

  @Patch(":id/complete")
  complete(@Param("id") id: string, @Body() dto: CompleteUploadDto) {
    return this.svc.completeUpload(id, dto);
  }

  @Get()
  list(@Query() q: QueryFilesDto) {
    return this.svc.list(q);
  }

  @Get(":id/view")
  async viewFile(@Param("id") id: string, @Req() req: any) {
    return this.svc.getSignedViewUrl(id, req.user);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.svc.delete(id);
  }
}
