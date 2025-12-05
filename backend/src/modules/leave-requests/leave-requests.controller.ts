import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { LeaveRequestsService } from './leave-requests.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { LeaveStatus } from '../../database/entities/leave-request.entity';

@Controller('leave-requests')
@UseGuards(JwtAuthGuard)
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  @Post()
  create(@Body() createLeaveRequestDto: CreateLeaveRequestDto, @Request() req) {
    return this.leaveRequestsService.create(
      createLeaveRequestDto,
      req.user.userId,
    );
  }

  @Get()
  findAll(
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: LeaveStatus,
  ) {
    return this.leaveRequestsService.findAll({
      employeeId: employeeId ? parseInt(employeeId) : undefined,
      status,
    });
  }

  @Get('balance/:employeeId/:year')
  getBalance(
    @Param('employeeId') employeeId: string,
    @Param('year') year: string,
  ) {
    return this.leaveRequestsService.getLeaveBalance(
      parseInt(employeeId),
      parseInt(year),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leaveRequestsService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateLeaveRequestDto: UpdateLeaveRequestDto,
    @Request() req,
  ) {
    return this.leaveRequestsService.update(
      +id,
      updateLeaveRequestDto,
      req.user.userId,
    );
  }
}
