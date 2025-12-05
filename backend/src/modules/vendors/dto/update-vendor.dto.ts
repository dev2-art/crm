import { PartialType } from '@nestjs/mapped-types';
import { CreateVendorDto } from './create-vendor.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { VendorStatus } from '../../../database/entities/vendor.entity';

export class UpdateVendorDto extends PartialType(CreateVendorDto) {
  @IsEnum(VendorStatus)
  @IsOptional()
  status?: VendorStatus;
}
