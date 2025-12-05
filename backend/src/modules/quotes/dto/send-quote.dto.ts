import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum SendMethod {
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
  BOTH = 'both',
}

export class SendQuoteDto {
  @IsEnum(SendMethod)
  method: SendMethod;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  recipientEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  recipientMobile?: string;

  @IsOptional()
  @IsString()
  message?: string;
}
