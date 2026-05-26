import { IsInt, IsNumber, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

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

  @IsOptional()
  @IsNumber()
  initialYaw?: number;

  @IsOptional()
  @IsNumber()
  initialPitch?: number;

  @IsOptional()
  @IsNumber()
  initialFov?: number;
}
