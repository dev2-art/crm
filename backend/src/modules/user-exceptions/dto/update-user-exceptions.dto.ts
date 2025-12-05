import { IsArray, IsString, IsOptional } from 'class-validator';

export class UpdateUserExceptionsDto {
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  moduleKeys?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  featureKeys?: string[];
}
