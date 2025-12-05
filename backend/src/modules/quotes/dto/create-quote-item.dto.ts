import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
  MaxLength,
} from 'class-validator';
import { QuoteItemType } from '../../../database/entities/quote-item.entity';

export class CreateQuoteItemDto {
  @IsNumber()
  @Min(1)
  dayNumber: number;

  @IsEnum(QuoteItemType)
  itemType: QuoteItemType;

  @IsOptional()
  @IsNumber()
  activityId?: number;

  @IsString()
  @MaxLength(255)
  itemName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  startTime?: string;

  @IsOptional()
  @IsString()
  endTime?: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsString()
  @MaxLength(10)
  currency: string;

  @IsNumber()
  @Min(0)
  unitCostPrice: number;

  @IsNumber()
  @Min(0)
  unitSellingPrice: number;

  @IsOptional()
  @IsString()
  cancellationPolicy?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  photos?: string[];

  @IsOptional()
  customFields?: Record<string, any>;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isIncluded?: boolean;
}
