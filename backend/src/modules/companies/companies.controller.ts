import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Res,
  ParseIntPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ToggleModuleDto } from './dto/toggle-module.dto';
import { ToggleFeatureDto } from './dto/toggle-feature.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto, @Request() req) {
    return this.companiesService.create(createCompanyDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.companiesService.findAll();
  }

  @Get(':id/tenant-admin')
  @FeatureAccess('system.companies.manage')
  getTenantAdmin(@Param('id', ParseIntPipe) id: number, @Request() req) {
    console.log(
      '[COMPANIES-CONTROLLER] getTenantAdmin called - companyId:',
      id,
      'user:',
      req.user?.id,
    );
    return this.companiesService.getTenantAdmin(id, req.user);
  }

  @Post(':id/reset-tenant-admin-password')
  @HttpCode(HttpStatus.OK)
  @FeatureAccess('system.companies.manage')
  async resetTenantAdminPassword(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    console.log(
      '[COMPANIES-CONTROLLER] resetTenantAdminPassword called - companyId:',
      id,
      'user:',
      req.user?.id,
    );
    return this.companiesService.resetTenantAdminPassword(id, req.user);
  }

  @Get(':id/modules')
  getModules(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.getModules(id);
  }

  @Get(':id/features')
  getFeatures(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.getFeatures(id);
  }

  @Post(':id/modules/toggle')
  @HttpCode(HttpStatus.OK)
  toggleModule(
    @Param('id', ParseIntPipe) id: number,
    @Body() toggleModuleDto: ToggleModuleDto,
    @Request() req,
  ) {
    return this.companiesService.toggleModule(id, toggleModuleDto, req.user.id);
  }

  @Post(':id/features/toggle')
  @HttpCode(HttpStatus.OK)
  toggleFeature(
    @Param('id', ParseIntPipe) id: number,
    @Body() toggleFeatureDto: ToggleFeatureDto,
    @Request() req,
  ) {
    return this.companiesService.toggleFeature(
      id,
      toggleFeatureDto,
      req.user.id,
    );
  }

  @Get(':id/entitlements-matrix')
  getEntitlementsMatrix(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.getEntitlementsMatrix(id);
  }

  @Get(':id/roles')
  getRoles(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.getRoles(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @Request() req,
  ) {
    return this.companiesService.update(id, updateCompanyDto, req.user.id);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  suspend(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.companiesService.suspend(id, req.user.id);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  activate(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.companiesService.activate(id, req.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.companiesService.remove(id, req.user.id);
  }
}
