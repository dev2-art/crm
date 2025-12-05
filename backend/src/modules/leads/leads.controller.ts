import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { FeatureAccessGuard } from '../../common/guards/feature-access.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Controller('leads')
@UseGuards(JwtAuthGuard, RolesGuard, FeatureAccessGuard)
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @FeatureAccess('leads.create')
  create(@Body() createLeadDto: CreateLeadDto, @CurrentUser() user: any) {
    return this.leadsService.create(createLeadDto, user.id);
  }

  @Get()
  @FeatureAccess('leads.view')
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query() filters: any,
    @CurrentUser() user: any,
  ) {
    return this.leadsService.findAll(paginationDto, filters, user);
  }

  @Get('stats')
  @FeatureAccess('leads.view')
  getStats(@CurrentUser() user: any) {
    return this.leadsService.getLeadStats(user);
  }

  @Get(':id')
  @FeatureAccess('leads.view')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.leadsService.findOne(id, user);
  }

  @Patch(':id')
  @FeatureAccess('leads.edit')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLeadDto: UpdateLeadDto,
    @CurrentUser() user: any,
  ) {
    return this.leadsService.update(id, updateLeadDto, user);
  }

  @Patch(':id/assign')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @FeatureAccess('leads.edit')
  assignLead(
    @Param('id', ParseIntPipe) id: number,
    @Body('assignedTo', ParseIntPipe) assignedTo: number,
    @CurrentUser() user: any,
  ) {
    return this.leadsService.assignLead(id, assignedTo, user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @FeatureAccess('leads.delete')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.leadsService.remove(id, user);
  }
}
