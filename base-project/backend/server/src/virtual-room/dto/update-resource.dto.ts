import { IsIn, IsOptional, IsObject, IsString, MinLength } from 'class-validator';

export class UpdateResourceDto {
  @IsOptional()
  @IsString()
  @IsIn(['LINK', 'IMAGE', 'VIDEO', 'GRID'])
  type?: 'LINK' | 'IMAGE' | 'VIDEO' | 'GRID';

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  /** For type GRID: { items: [{ resourceId: string, title?: string }] } */
  @IsOptional()
  @IsObject()
  metadata?: { items?: Array<{ resourceId: string; title?: string }> };
}
