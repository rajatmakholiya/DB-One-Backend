import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  IsNotEmpty,
} from "class-validator";

export class CreatePresignDto {
  @IsString()
  @IsNotEmpty()
  ownerType: string;

  @IsString()
  @IsNotEmpty()
  ownerId: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @IsOptional()
  @IsNumber()
  size?: number;

  @IsOptional()
  @IsString()
  fileName?: string;

  // new field for dual-policy setup
  @IsOptional()
  @IsIn(["public", "private"])
  visibility?: "public" | "private" = "private";
}
