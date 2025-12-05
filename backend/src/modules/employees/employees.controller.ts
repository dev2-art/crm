import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { ListEmployeesDto } from './dto/list-employees.dto';
import { GenerateCredentialsDto } from './dto/generate-credentials.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FeatureAccessGuard } from '../../common/guards/feature-access.guard';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';

@Controller('employees')
@UseGuards(JwtAuthGuard, FeatureAccessGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @FeatureAccess('hr.employees.add')
  create(@Body() createEmployeeDto: CreateEmployeeDto, @Request() req) {
    return this.employeesService.create(
      createEmployeeDto,
      req.user?.sub,
      req.user?.companyId,
    );
  }

  @Get()
  @FeatureAccess('hr.employees.view')
  findAll(@Query() listDto: ListEmployeesDto, @Request() req) {
    return this.employeesService.findAll(listDto, req.user?.companyId);
  }

  @Get(':id')
  @FeatureAccess('hr.employees.view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.employeesService.findOne(id);
  }

  @Patch(':id')
  @FeatureAccess('hr.employees.edit')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
    @Request() req,
  ) {
    return this.employeesService.update(id, updateEmployeeDto, req.user?.sub);
  }

  @Delete(':id')
  @FeatureAccess('hr.employees.delete')
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    await this.employeesService.remove(id, req.user?.sub);
    return { success: true };
  }

  @Post(':id/credentials/generate')
  @FeatureAccess('hr.employees.edit')
  generateCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() generateDto: GenerateCredentialsDto,
    @Request() req,
  ) {
    return this.employeesService.generateCredentials(
      id,
      generateDto,
      req.user?.sub,
      req.user?.companyId,
    );
  }

  @Post(':id/credentials/reset')
  @FeatureAccess('hr.employees.edit')
  resetCredentials(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.employeesService.resetCredentials(
      id,
      req.user?.sub,
      req.user?.companyId,
    );
  }

  @Post(':id/credentials/suspend')
  @FeatureAccess('hr.employees.edit')
  suspendCredentials(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.employeesService.suspendCredentials(
      id,
      req.user?.sub,
      req.user?.companyId,
    );
  }

  @Post(':id/credentials/reactivate')
  @FeatureAccess('hr.employees.edit')
  reactivateCredentials(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.employeesService.reactivateCredentials(
      id,
      req.user?.sub,
      req.user?.companyId,
    );
  }
}
