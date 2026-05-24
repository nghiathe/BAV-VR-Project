import { IsIn, IsOptional, IsObject, IsString, MinLength, ValidateIf } from 'class-validator';

export class CreateResourceDto {
  @IsString()
  @IsIn(['LINK', 'IMAGE', 'VIDEO', 'GRID'])
  type: 'LINK' | 'IMAGE' | 'VIDEO' | 'GRID';

  @ValidateIf((o) => o.type !== 'GRID')
  @IsString()
  @MinLength(1, { message: 'url is required when type is not GRID' })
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
