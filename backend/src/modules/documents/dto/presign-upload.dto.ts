import { IsString, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { DocumentType } from '../../../database/entities/employee-document.entity';

export class PresignUploadDto {
  @IsNumber()
  employeeId: number;

  @IsEnum(DocumentType)
  docType: DocumentType;

  @IsString()
  contentType: string;

  @IsString()
  originalFilename: string;

  @IsNumber()
  @Min(1)
  @Max(10485760)
  sizeBytes: number;
}
