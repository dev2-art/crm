import { IsNumber, IsOptional, IsString } from 'class-validator';

export class DuplicateQuoteDto {
  @IsNumber()
  sourceQuoteId: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
