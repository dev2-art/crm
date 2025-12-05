import { IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { DocumentType } from '../../../database/entities/employee-document.entity';

export class FinalizeUploadDto {
  @IsNumber()
  employeeId: number;

  @IsEnum(DocumentType)
  docType: DocumentType;

  @IsString()
  s3Key: string;

  @IsString()
  originalFilename: string;

  @IsString()
  contentType: string;

  @IsNumber()
  sizeBytes: number;

  @IsString()
  @IsOptional()
  etag?: string;
}
