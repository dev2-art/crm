import {
  Controller,
  Get,
  Put,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { RolePermissionsService } from './role-permissions.service';
import { UpdateRolePermissionsDto } from './dto/update-role-permissions.dto';
import { GetAuditLogsDto } from './dto/get-audit-logs.dto';
import { RestoreVersionDto } from './dto/restore-version.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('role-permissions')
@UseGuards(JwtAuthGuard)
export class RolePermissionsController {
  constructor(
    private readonly rolePermissionsService: RolePermissionsService,
  ) {}

  @Get(':role')
  async getRolePermissions(@Param('role') role: string) {
    return this.rolePermissionsService.getRolePermissions(role);
  }

  @Put(':role')
  async updateRolePermissions(
    @Param('role') role: string,
    @Body() updateDto: UpdateRolePermissionsDto,
    @Request() req,
  ) {
    if (req.user.role !== 'admin') {
      throw new Error('Only admins can update role permissions');
    }

    return this.rolePermissionsService.updateRolePermissions(
      role,
      updateDto,
      req.user.email,
      req.user.name || req.user.email,
    );
  }

  @Post(':role/reset')
  async resetRolePermissions(@Param('role') role: string, @Request() req) {
    if (req.user.role !== 'admin') {
      throw new Error('Only admins can reset role permissions');
    }

    return this.rolePermissionsService.resetRolePermissions(
      role,
      req.user.email,
      req.user.name || req.user.email,
    );
  }

  @Get('audit-logs/all')
  async getAuditLogs(@Query() query: GetAuditLogsDto, @Request() req) {
    if (req.user.role !== 'admin') {
      throw new Error('Only admins can view audit logs');
    }

    return this.rolePermissionsService.getAuditLogs(query);
  }

  @Get(':role/versions')
  async getVersionHistory(@Param('role') role: string, @Request() req) {
    if (req.user.role !== 'admin') {
      throw new Error('Only admins can view version history');
    }

    return this.rolePermissionsService.getVersionHistory(role);
  }

  @Post(':role/restore')
  async restoreVersion(
    @Param('role') role: string,
    @Body() restoreDto: RestoreVersionDto,
    @Request() req,
  ) {
    if (req.user.role !== 'admin') {
      throw new Error('Only admins can restore versions');
    }

    return this.rolePermissionsService.restoreVersion(
      role,
      restoreDto.versionId,
      req.user.email,
      req.user.name || req.user.email,
    );
  }
}
