import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { ListLeavesDto } from './dto/list-leaves.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FeatureAccessGuard } from '../../common/guards/feature-access.guard';
import { FeatureAccess } from '../../common/decorators/feature-access.decorator';

@Controller('leaves')
@UseGuards(JwtAuthGuard, FeatureAccessGuard)
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @Post()
  @FeatureAccess('hr.leaves.apply')
  create(@Body() createLeaveDto: CreateLeaveDto) {
    return this.leavesService.create(createLeaveDto);
  }

  @Get()
  @FeatureAccess('hr.leaves.view')
  findAll(@Query() listDto: ListLeavesDto) {
    return this.leavesService.findAll(listDto);
  }

  @Get(':id')
  @FeatureAccess('hr.leaves.view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.leavesService.findOne(id);
  }

  @Patch(':id')
  @FeatureAccess('hr.leaves.approve')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateLeaveStatusDto,
    @Request() req,
  ) {
    return this.leavesService.updateStatus(id, updateDto, req.user.id);
  }
}
