import {
  IsString,
  IsBoolean,
  IsNumber,
  IsOptional,
  Length,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';

export class CreateHRRoleDto {
  @IsString()
  @IsOptional()
  @Length(1, 50)
  code?: string;

  @IsString()
  @Length(1, 150)
  name: string;

  @IsString()
  @IsOptional()
  @Length(1, 500)
  description?: string;

  @IsNumber()
  @IsNotEmpty()
  departmentId: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(10)
  level?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
