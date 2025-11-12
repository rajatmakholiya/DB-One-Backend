import { IsOptional, IsString } from "class-validator";

export class LogActivityDto {
  @IsString() event!: string;
  @IsString() action!: string;
  @IsOptional() meta?: any;
  @IsOptional() @IsString() ipAddress?: string;
  @IsOptional() @IsString() deviceType?: string;
}
