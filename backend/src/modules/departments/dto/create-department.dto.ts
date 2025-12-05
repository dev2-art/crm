import {
  IsString,
  IsBoolean,
  IsOptional,
  Length,
  IsNumber,
} from 'class-validator';

export class CreateDepartmentDto {
  @IsString()
  @Length(1, 150)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  hodId?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
