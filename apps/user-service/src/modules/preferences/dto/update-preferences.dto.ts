import { IsString } from "class-validator";

export class UpdatePreferencesDto {
  @IsString()
  key: string;

  @IsString()
  value: string;
}
