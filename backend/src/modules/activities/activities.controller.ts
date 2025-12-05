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
import { ActivitiesService } from './activities.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Controller('activities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  create(
    @Body() createActivityDto: CreateActivityDto,
    @CurrentUser() user: any,
  ) {
    return this.activitiesService.create(createActivityDto, user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query() filters: any,
    @CurrentUser() user: any,
  ) {
    return this.activitiesService.findAll(paginationDto, filters, user.role);
  }

  @Get('stats')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  getStats() {
    return this.activitiesService.getActivityStats();
  }

  @Get('destinations')
  getDestinations() {
    return this.activitiesService.getDestinations();
  }

  @Get('vendors')
  getVendors() {
    return this.activitiesService.getVendors();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.activitiesService.findOne(id, user.role);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateActivityDto: UpdateActivityDto,
    @CurrentUser() user: any,
  ) {
    return this.activitiesService.update(
      id,
      updateActivityDto,
      user.userId,
      user.role,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.activitiesService.remove(id);
  }
}
