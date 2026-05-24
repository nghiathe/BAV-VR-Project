import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class RecordViewDto {
  @IsString()
  @MaxLength(512)
  path: string;

  @IsOptional()
  @IsUUID()
  virtualRoomId?: string;
}
