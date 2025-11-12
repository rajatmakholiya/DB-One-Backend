import { IsString } from 'class-validator';

export class UpsertMetaDto {
  @IsString() key!: string;
  value!: any;
}
