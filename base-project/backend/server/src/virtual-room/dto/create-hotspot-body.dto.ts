import { IsEnum, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { HotspotActionTypeDto } from './create-hotspot.dto';

/** Body for POST scenes/:sceneId/hotspots (sceneId comes from param) */
export class CreateHotspotBodyDto {
  @IsNumber()
  yaw: number;

  @IsNumber()
  pitch: number;

  @IsOptional()
  @IsNumber()
  xPercent?: number;

  @IsOptional()
  @IsNumber()
  yPercent?: number;

  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsEnum(HotspotActionTypeDto)
  actionType?: HotspotActionTypeDto;

  @IsOptional()
  @IsString()
  arrowDirection?: string;

  @IsOptional()
  @IsUUID()
  resourceId?: string;

  @IsOptional()
  @IsUUID()
  targetSceneId?: string;
}
