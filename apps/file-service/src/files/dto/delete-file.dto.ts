import { IsString } from "class-validator";
export class DeleteFileDto {
  @IsString() id: string;
}
