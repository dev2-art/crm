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
} from '@nestjs/common';
import { HRRolesService } from './hr-roles.service';
import { CreateHRRoleDto } from './dto/create-hr-role.dto';
import { UpdateHRRoleDto } from './dto/update-hr-role.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FeatureAccessGuard } from '../../common/guards/feature-access.guard';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';

@Controller('hr-roles')
@UseGuards(JwtAuthGuard, FeatureAccessGuard)
export class HRRolesController {
  constructor(private readonly hrRolesService: HRRolesService) {}

  @Post()
  @FeatureAccess('hr.roles.manage')
  create(@Body() createHRRoleDto: CreateHRRoleDto, @Request() req) {
    return this.hrRolesService.create(createHRRoleDto, req.user.companyId);
  }

  @Get()
  @FeatureAccess('hr.roles.view')
  findAll(@Request() req) {
    return this.hrRolesService.findAll(req.user.companyId);
  }

  @Get('active')
  @FeatureAccess('hr.roles.view')
  findActive(@Request() req) {
    return this.hrRolesService.findActive(req.user.companyId);
  }

  @Get(':id')
  @FeatureAccess('hr.roles.view')
  findOne(@Param('id') id: string, @Request() req) {
    return this.hrRolesService.findOne(+id, req.user.companyId);
  }

  @Patch(':id')
  @FeatureAccess('hr.roles.manage')
  update(
    @Param('id') id: string,
    @Body() updateHRRoleDto: UpdateHRRoleDto,
    @Request() req,
  ) {
    return this.hrRolesService.update(+id, updateHRRoleDto, req.user.companyId);
  }

  @Delete(':id')
  @FeatureAccess('hr.roles.manage')
  remove(@Param('id') id: string, @Request() req) {
    return this.hrRolesService.remove(+id, req.user.companyId);
  }
}
