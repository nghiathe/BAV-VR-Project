import { IsInt, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateSceneDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  imageUrl?: string;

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
