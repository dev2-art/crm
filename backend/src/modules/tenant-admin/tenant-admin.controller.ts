import {
  Controller,
  Get,
  Post,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
  ParseIntPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CompaniesService } from '../companies/companies.service';

@Controller('tenant-admin')
@UseGuards(JwtAuthGuard)
export class TenantAdminController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get(':companyId/credentials')
  getTenantAdminCredentials(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Request() req,
  ) {
    console.log(
      `[TENANT-ADMIN] GET credentials called for company ${companyId}`,
    );
    return this.companiesService.getTenantAdmin(companyId, req.user);
  }

  @Post(':companyId/reset-password')
  @HttpCode(HttpStatus.OK)
  async resetTenantAdminPassword(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Request() req,
    @Res() res: Response,
  ) {
    console.log(
      `[TENANT-ADMIN] POST reset-password called for company ${companyId}`,
    );
    const result = await this.companiesService.resetTenantAdminPassword(
      companyId,
      req.user.id,
    );

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.json({
      email: result.email,
      name: result.name,
      password: result.password,
      passwordAvailable: true,
    });
  }
}
