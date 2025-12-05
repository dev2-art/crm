import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Request,
  Logger,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { PresignUploadDto } from './dto/presign-upload.dto';
import { FinalizeUploadDto } from './dto/finalize-upload.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  private readonly logger = new Logger(DocumentsController.name);

  constructor(private readonly documentsService: DocumentsService) {}

  @Post('presign')
  presignUpload(@Body() presignUploadDto: PresignUploadDto, @Request() req) {
    return this.documentsService.presignUpload(presignUploadDto, req.user.sub);
  }

  @Post('finalize')
  finalizeUpload(@Body() finalizeUploadDto: FinalizeUploadDto, @Request() req) {
    this.logger.log(
      `[CONTROLLER] Finalize request from user: ${req.user?.sub ?? req.user?.id}`,
    );
    this.logger.debug(`[CONTROLLER] User object: ${JSON.stringify(req.user)}`);
    this.logger.debug(`[CONTROLLER] DTO: ${JSON.stringify(finalizeUploadDto)}`);

    const userId = req.user?.sub ?? req.user?.id;
    if (!userId) {
      this.logger.error('[CONTROLLER] User ID not found in request');
      throw new Error('User ID not found in request');
    }

    return this.documentsService.finalizeUpload(finalizeUploadDto, userId);
  }

  @Post('finalize-v2')
  async finalizeUploadV2(
    @Body() finalizeUploadDto: FinalizeUploadDto,
    @Request() req,
  ) {
    this.logger.log(
      `[CONTROLLER-V2] WORKAROUND - Finalize V2 request from user: ${req.user?.sub ?? req.user?.id}`,
    );

    const userId = req.user?.sub ?? req.user?.id;
    if (!userId) {
      this.logger.error('[CONTROLLER-V2] User ID not found in request');
      throw new Error('User ID not found in request');
    }

    return this.documentsService.finalizeUploadV2(finalizeUploadDto, userId);
  }

  @Get('employee/:employeeId')
  findByEmployee(@Param('employeeId') employeeId: string, @Request() req) {
    const companyId = req.user.companyId;
    return this.documentsService.findByEmployee(+employeeId, companyId);
  }

  @Get(':id/download-url')
  getDownloadUrl(@Param('id') id: string) {
    return this.documentsService.getDownloadUrl(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.documentsService.remove(+id);
  }
}
