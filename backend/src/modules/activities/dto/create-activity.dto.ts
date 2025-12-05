import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsDateString,
} from 'class-validator';
import {
  ActivityStatus,
  DayOfWeek,
} from '../../../database/entities/activity.entity';

export class CreateActivityDto {
  @IsString()
  @IsNotEmpty()
  vendorName: string;

  @IsString()
  @IsNotEmpty()
  destination: string;

  @IsString()
  @IsOptional()
  cityName?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  hotelCategory?: string;

  @IsString()
  @IsNotEmpty()
  activityName: string;

  @IsString()
  @IsOptional()
  activityDescription?: string;

  @IsEnum(DayOfWeek)
  @IsOptional()
  activityCloseDay?: DayOfWeek;

  @IsString()
  @IsOptional()
  activityLocation?: string;

  @IsString()
  @IsOptional()
  roomCategory?: string;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @IsNotEmpty()
  baseRate: number;

  @IsNumber()
  @IsOptional()
  markupPercentage?: number;

  @IsNumber()
  @IsOptional()
  extraBedAdult?: number;

  @IsNumber()
  @IsOptional()
  extraBedChild?: number;

  @IsNumber()
  @IsOptional()
  withoutExtraBedChild?: number;

  @IsNumber()
  @IsOptional()
  transactionFee?: number;

  @IsString()
  @IsOptional()
  cancellationPolicy?: string;

  @IsNumber()
  @IsOptional()
  cancellationDays?: number;

  @IsDateString()
  @IsOptional()
  rateValidFrom?: string;

  @IsDateString()
  @IsOptional()
  rateValidTill?: string;

  @IsString()
  @IsOptional()
  activityTags?: string;

  @IsNumber()
  @IsOptional()
  rating?: number;
}
