import { Controller, Get, UseGuards } from '@nestjs/common';
import { LeaveTypesService } from './leave-types.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('leave-types')
@UseGuards(JwtAuthGuard)
export class LeaveTypesController {
  constructor(private readonly leaveTypesService: LeaveTypesService) {}

  @Get()
  findAll() {
    return this.leaveTypesService.findAll();
  }

  @Get('active')
  findActive() {
    return this.leaveTypesService.findActive();
  }
}
