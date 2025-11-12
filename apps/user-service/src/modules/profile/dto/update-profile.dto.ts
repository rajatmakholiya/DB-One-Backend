import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() avatarFileId?: string; // from File Service
  @IsOptional() @IsString() gender?: string;
  @IsOptional() @IsDateString() dob?: string;
  @IsOptional() @IsString() countryCode?: string;
}
