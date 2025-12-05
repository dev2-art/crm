import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
  IsDateString,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DestinationType } from '../../../database/entities/quote.entity';
import { CreateQuoteItemDto } from './create-quote-item.dto';

export class CreateQuoteDto {
  @IsNumber()
  leadId: number;

  @IsEnum(DestinationType)
  destinationType: DestinationType;

  @IsString()
  @MaxLength(255)
  customerName: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  customerEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  customerMobile?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  destination?: string;

  @IsOptional()
  @IsDateString()
  travelStartDate?: string;

  @IsOptional()
  @IsDateString()
  travelEndDate?: string;

  @IsNumber()
  @Min(1)
  numberOfPax: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  numberOfAdults?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  numberOfChildren?: number;

  @IsString()
  @MaxLength(10)
  currency: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  profitPercentage: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  termsAndConditions?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  paymentLink?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuoteItemDto)
  items: CreateQuoteItemDto[];
}
