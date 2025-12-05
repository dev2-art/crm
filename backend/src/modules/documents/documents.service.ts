import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  EmployeeDocument,
  DocumentStatus,
} from '../../database/entities/employee-document.entity';
import { Employee } from '../../database/entities/employee.entity';
import { StorageService } from '../storage/storage.service';
import { PresignUploadDto } from './dto/presign-upload.dto';
import { FinalizeUploadDto } from './dto/finalize-upload.dto';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    @InjectRepository(EmployeeDocument)
    private documentsRepository: Repository<EmployeeDocument>,
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
    private storageService: StorageService,
  ) {}

  async presignUpload(presignUploadDto: PresignUploadDto, userId: number) {
    const maxSize = 10 * 1024 * 1024;
    if (presignUploadDto.sizeBytes > maxSize) {
      throw new BadRequestException('File size exceeds 10MB limit');
    }

    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(presignUploadDto.contentType)) {
      throw new BadRequestException('File type not allowed');
    }

    const { url, s3Key, expiresIn } =
      await this.storageService.generatePresignedUploadUrl(
        presignUploadDto.employeeId,
        presignUploadDto.docType,
        presignUploadDto.contentType,
        presignUploadDto.originalFilename,
      );

    return {
      uploadUrl: url,
      s3Key,
      expiresIn,
    };
  }

  async finalizeUpload(finalizeUploadDto: FinalizeUploadDto, userId: number) {
    try {
      this.logger.log(
        `[FINALIZE] Starting finalize upload for employee ${finalizeUploadDto.employeeId}, docType: ${finalizeUploadDto.docType}, userId: ${userId}`,
      );
      this.logger.debug(`[FINALIZE] DTO: ${JSON.stringify(finalizeUploadDto)}`);

      const employee = await this.employeesRepository.findOne({
        where: { id: finalizeUploadDto.employeeId },
      });
      if (!employee) {
        this.logger.error(
          `[FINALIZE] Employee not found: ${finalizeUploadDto.employeeId}`,
        );
        throw new NotFoundException(
          `Employee with ID ${finalizeUploadDto.employeeId} not found`,
        );
      }

      const existingDocs = await this.documentsRepository.find({
        where: {
          employeeId: finalizeUploadDto.employeeId,
          docType: finalizeUploadDto.docType,
          status: DocumentStatus.ACTIVE,
        },
      });

      this.logger.log(
        `[FINALIZE] Found ${existingDocs.length} existing ACTIVE documents to supersede`,
      );

      for (const doc of existingDocs) {
        doc.status = DocumentStatus.SUPERSEDED;
        await this.documentsRepository.save(doc);
      }

      const document = this.documentsRepository.create({
        employeeId: finalizeUploadDto.employeeId,
        companyId: employee.companyId,
        docType: finalizeUploadDto.docType,
        s3Key: finalizeUploadDto.s3Key,
        originalFilename: finalizeUploadDto.originalFilename,
        contentType: finalizeUploadDto.contentType,
        sizeBytes: finalizeUploadDto.sizeBytes,
        etag: finalizeUploadDto.etag,
        uploadedBy: userId,
        status: DocumentStatus.ACTIVE,
      });

      this.logger.debug(
        `[FINALIZE] Created document entity: ${JSON.stringify({
          employeeId: document.employeeId,
          docType: document.docType,
          s3Key: document.s3Key,
          uploadedBy: document.uploadedBy,
          status: document.status,
        })}`,
      );

      const saved = await this.documentsRepository.save(document);

      this.logger.log(`[FINALIZE] Successfully saved document ID: ${saved.id}`);
      return saved;
    } catch (error) {
      this.logger.error(`[FINALIZE] ERROR: ${error.message}`, {
        stack: error.stack,
        code: error.code,
        detail: error.detail,
        constraint: error.constraint,
        table: error.table,
        column: error.column,
        dto: finalizeUploadDto,
        userId,
      });

      throw new BadRequestException(
        `Failed to finalize document upload: ${error.message}`,
      );
    }
  }

  async finalizeUploadV2(
    finalizeUploadDto: FinalizeUploadDto,
    userId: number,
  ): Promise<EmployeeDocument> {
    this.logger.log(
      `[FINALIZE-V2] WORKAROUND ENDPOINT - Starting finalize upload for employee ${finalizeUploadDto.employeeId}, docType: ${finalizeUploadDto.docType}, userId: ${userId}`,
    );

    try {
      const existingDocs = await this.documentsRepository.find({
        where: {
          employeeId: finalizeUploadDto.employeeId,
          docType: finalizeUploadDto.docType,
          status: DocumentStatus.ACTIVE,
        },
      });

      this.logger.log(
        `[FINALIZE-V2] Found ${existingDocs.length} existing ACTIVE documents to supersede`,
      );

      for (const doc of existingDocs) {
        doc.status = DocumentStatus.SUPERSEDED;
        await this.documentsRepository.save(doc);
      }

      const document = this.documentsRepository.create({
        employeeId: finalizeUploadDto.employeeId,
        docType: finalizeUploadDto.docType,
        s3Key: finalizeUploadDto.s3Key,
        originalFilename: finalizeUploadDto.originalFilename,
        contentType: finalizeUploadDto.contentType,
        sizeBytes: finalizeUploadDto.sizeBytes,
        etag: finalizeUploadDto.etag,
        uploadedBy: userId,
        status: DocumentStatus.ACTIVE,
      });

      const saved: EmployeeDocument =
        await this.documentsRepository.save(document);

      this.logger.log(
        `[FINALIZE-V2] Successfully saved document ID: ${saved.id}`,
      );
      return saved;
    } catch (error) {
      this.logger.error(`[FINALIZE-V2] ERROR: ${error.message}`, error.stack);
      throw new BadRequestException(
        `Failed to finalize document upload: ${error.message}`,
      );
    }
  }

  async findByEmployee(
    employeeId: number,
    companyId: number,
  ): Promise<EmployeeDocument[]> {
    const employee = await this.employeesRepository.findOne({
      where: { id: employeeId, companyId },
    });

    if (!employee) {
      this.logger.warn(
        `Employee ${employeeId} not found in company ${companyId}`,
      );
      throw new NotFoundException('Employee not found');
    }

    const documents = await this.documentsRepository.find({
      where: {
        employeeId,
        status: DocumentStatus.ACTIVE,
      },
      order: { uploadedAt: 'DESC' },
    });

    this.logger.log(
      `Found ${documents.length} documents for employee ${employeeId}`,
    );
    return documents;
  }

  async getDownloadUrl(id: number): Promise<string> {
    const document = await this.documentsRepository.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return await this.storageService.generatePresignedDownloadUrl(
      document.s3Key,
    );
  }

  async remove(id: number): Promise<void> {
    const document = await this.documentsRepository.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    document.status = DocumentStatus.DELETED;
    await this.documentsRepository.save(document);

    try {
      await this.storageService.deleteFile(document.s3Key);
    } catch (error) {
      console.error('Failed to delete file from S3:', error);
    }
  }
}
