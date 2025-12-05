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
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FeatureAccessGuard } from '../../common/guards/feature-access.guard';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';

@Controller('departments')
@UseGuards(JwtAuthGuard, FeatureAccessGuard)
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  @FeatureAccess('hr.departments.manage')
  create(@Body() createDepartmentDto: CreateDepartmentDto, @Request() req) {
    return this.departmentsService.create(
      createDepartmentDto,
      req.user.companyId,
    );
  }

  @Get()
  @FeatureAccess('hr.departments.view')
  findAll(@Request() req) {
    return this.departmentsService.findAll(req.user.companyId);
  }

  @Get('active')
  @FeatureAccess('hr.departments.view')
  findActive(@Request() req) {
    return this.departmentsService.findActive(req.user.companyId);
  }

  @Get(':id')
  @FeatureAccess('hr.departments.view')
  findOne(@Param('id') id: string, @Request() req) {
    return this.departmentsService.findOne(+id, req.user.companyId);
  }

  @Patch(':id')
  @FeatureAccess('hr.departments.manage')
  update(
    @Param('id') id: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
    @Request() req,
  ) {
    return this.departmentsService.update(
      +id,
      updateDepartmentDto,
      req.user.companyId,
    );
  }

  @Delete(':id')
  @FeatureAccess('hr.departments.manage')
  remove(@Param('id') id: string, @Request() req) {
    return this.departmentsService.remove(+id, req.user.companyId);
  }
}
