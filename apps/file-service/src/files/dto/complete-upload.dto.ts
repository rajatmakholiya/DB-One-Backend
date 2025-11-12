import { IsString, IsOptional, IsObject } from "class-validator";

export class CompleteUploadDto {
  @IsString()
  @IsOptional()
  url?: string;

  @IsOptional()
  @IsObject()
  meta?: Record<string, any>;
}
