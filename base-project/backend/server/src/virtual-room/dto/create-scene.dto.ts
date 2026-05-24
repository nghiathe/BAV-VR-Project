import { IsInt, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateSceneDto {
  @IsUUID()
  virtualRoomId: string;

  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(1)
  imageUrl: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
