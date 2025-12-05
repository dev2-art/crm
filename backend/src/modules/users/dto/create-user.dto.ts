import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  password?: string;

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
