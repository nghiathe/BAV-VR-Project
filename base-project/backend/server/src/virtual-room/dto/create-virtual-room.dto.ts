import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateVirtualRoomDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(1)
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
