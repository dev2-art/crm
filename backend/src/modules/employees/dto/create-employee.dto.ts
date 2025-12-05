import {
  IsString,
  IsEmail,
  IsNumber,
  IsEnum,
  IsDateString,
  IsOptional,
  MinLength,
  MaxLength,
  Min,
  IsInt,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EmployeeStatus } from '../../../database/entities/employee.entity';

class AddressDto {
  @IsString()
  @IsOptional()
  addressLine1?: string;

  @IsString()
  @IsOptional()
  addressLine2?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{6}$/, { message: 'Pincode must be 6 digits' })
  pincode?: string;

  @IsString()
  @IsOptional()
  country?: string;
}

class BankAccountDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  bankName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  branchName: string;

  @IsString()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, { message: 'Invalid IFSC code format' })
  ifscCode: string;

  @IsString()
  @MinLength(9)
  @MaxLength(18)
  accountNumber: string;

  @IsString()
  @IsOptional()
  accountHolderName?: string;
}

export class CreateEmployeeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  middleName?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  @Matches(/^[6-9]\d{9}$/, { message: 'Invalid phone number' })
  phone?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{12}$/, { message: 'Aadhaar must be 12 digits' })
  aadhaarNo?: string;

  @IsString()
  @IsOptional()
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]$/, { message: 'Invalid PAN format' })
  panNo?: string;

  @IsString()
  @IsOptional()
  voterId?: string;

  @IsString()
  @IsOptional()
  qualification?: string;

  @IsInt()
  departmentId: number;

  @IsInt()
  roleId: number;

  @IsDateString()
  hireDate: string;

  @IsDateString()
  @IsOptional()
  exitDate?: string;

  @IsNumber()
  @Min(0)
  salary: number;

  @IsEnum(EmployeeStatus)
  @IsOptional()
  status?: EmployeeStatus;

  @IsString()
  @IsOptional()
  officeEmail?: string;

  @IsString()
  @IsOptional()
  officePhone?: string;

  @IsString()
  @IsOptional()
  healthInsurancePolicy?: string;

  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  presentAddress?: AddressDto;

  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  permanentAddress?: AddressDto;

  @ValidateNested()
  @Type(() => BankAccountDto)
  @IsOptional()
  bankAccount?: BankAccountDto;

  @IsNumber()
  @IsOptional()
  userId?: number;
}
