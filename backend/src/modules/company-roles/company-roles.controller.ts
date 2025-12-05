import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Query,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { CompanyRolesService } from './company-roles.service';
import { UpdateRolePermissionsDto } from './dto/update-role-permissions.dto';
import { UpdateRoleFeaturePermissionsDto } from './dto/update-role-feature-permissions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('company-roles')
@UseGuards(JwtAuthGuard)
export class CompanyRolesController {
  constructor(private readonly companyRolesService: CompanyRolesService) {}

  @Get()
  async listRoles(@Request() req, @Query('companyId') companyId?: number) {
    const targetCompanyId =
      req.user.isSystemOwner && companyId ? companyId : req.user.companyId;

    return this.companyRolesService.listRoles(targetCompanyId);
  }

  @Get(':roleId')
  async getRole(@Param('roleId', ParseIntPipe) roleId: number, @Request() req) {
    return this.companyRolesService.getRole(roleId, req.user.companyId);
  }

  @Get(':roleId/permissions')
  async getRolePermissions(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Request() req,
  ) {
    return this.companyRolesService.getRolePermissions(
      roleId,
      req.user.companyId,
    );
  }

  @Post(':roleId/permissions')
  @HttpCode(HttpStatus.OK)
  async updateRolePermissions(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() updateDto: UpdateRolePermissionsDto,
    @Request() req,
  ) {
    // Only tenant admins can update role permissions
    if (!req.user.isTenantAdmin && req.user.role !== 'admin') {
      throw new ForbiddenException('Only tenant admins can update role permissions');
    }

    return this.companyRolesService.updateRolePermissions(
      roleId,
      req.user.companyId,
      updateDto,
      req.user.id,
    );
  }

  @Get(':roleId/feature-permissions')
  async getRoleFeaturePermissions(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Request() req,
  ) {
    return this.companyRolesService.getRoleFeaturePermissions(
      roleId,
      req.user.companyId,
    );
  }

  @Post(':roleId/feature-permissions')
  @HttpCode(HttpStatus.OK)
  async updateRoleFeaturePermissions(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() updateDto: UpdateRoleFeaturePermissionsDto,
    @Request() req,
  ) {
    // Only tenant admins can update role permissions
    if (!req.user.isTenantAdmin && req.user.role !== 'admin') {
      throw new ForbiddenException('Only tenant admins can update feature permissions');
    }

    return this.companyRolesService.updateRoleFeaturePermissions(
      roleId,
      req.user.companyId,
      updateDto.selectedFeatureKeys,
      req.user.id,
    );
  }
}
