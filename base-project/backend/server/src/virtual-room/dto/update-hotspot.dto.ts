import { IsEnum, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { HotspotActionTypeDto } from './create-hotspot.dto';

export class UpdateHotspotDto {
  @IsOptional()
  @IsNumber()
  yaw?: number;

  @IsOptional()
  @IsNumber()
  pitch?: number;

  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsNumber()
  xPercent?: number | null;

  @IsOptional()
  @IsNumber()
  yPercent?: number | null;

  @IsOptional()
  @IsEnum(HotspotActionTypeDto)
  actionType?: HotspotActionTypeDto;

  @IsOptional()
  @IsString()
  arrowDirection?: string | null;

  @IsOptional()
  @IsUUID()
  resourceId?: string | null;

  @IsOptional()
  @IsUUID()
  targetSceneId?: string | null;
}
