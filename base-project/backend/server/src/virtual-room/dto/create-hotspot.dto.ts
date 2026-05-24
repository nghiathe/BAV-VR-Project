import { IsEnum, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';

export enum HotspotActionTypeDto {
  SCENE = 'SCENE',
  RESOURCE_GRID = 'RESOURCE_GRID',
}

export class CreateHotspotDto {
  @IsUUID()
  sceneId: string;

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

  /** Arrow direction for SCENE-type: up, down, left, right. Default up. */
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
