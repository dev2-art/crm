import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
} from 'class-validator';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsNumber()
  @IsOptional()
  roleId?: number;

  @IsNumber()
  @IsOptional()
  departmentId?: number;

  @IsNumber()
  @IsOptional()
  employeeId?: number;

  @IsArray()
  @IsOptional()
  moduleKeys?: string[];

  @IsArray()
  @IsOptional()
  featureKeys?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
