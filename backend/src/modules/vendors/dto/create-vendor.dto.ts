import {
  IsNotEmpty,
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { VendorType } from '../../../database/entities/vendor.entity';

export class CreateVendorDto {
  @IsString()
  @IsNotEmpty()
  vendorName: string;

  @IsString()
  @IsNotEmpty()
  contactPerson: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsOptional()
  escalationContactName?: string;

  @IsString()
  @IsOptional()
  escalationContactPhone?: string;

  @IsEnum(VendorType)
  @IsNotEmpty()
  vendorType: VendorType;

  @IsString()
  @IsOptional()
  locationsCovered?: string;

  @IsString()
  @IsOptional()
  serviceLocations?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  website?: string;

  @IsDateString()
  @IsOptional()
  contractStartDate?: string;

  @IsDateString()
  @IsOptional()
  contractEndDate?: string;

  @IsDateString()
  @IsOptional()
  contractExpiry?: string;

  @IsDateString()
  @IsOptional()
  licenseExpiry?: string;

  @IsDateString()
  @IsOptional()
  taxDocumentExpiry?: string;

  @IsNumber()
  @IsOptional()
  rating?: number;

  @IsNumber()
  @IsOptional()
  markupPercentage?: number;

  @IsString()
  @IsOptional()
  groundContactName?: string;

  @IsString()
  @IsOptional()
  groundContactPhone?: string;
}
