import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveRequestsService } from './leave-requests.service';
import { LeaveRequestsController } from './leave-requests.controller';
import { LeaveRequest } from '../../database/entities/leave-request.entity';
import { LeaveBalance } from '../../database/entities/leave-balance.entity';
import { LeaveType } from '../../database/entities/leave-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LeaveRequest, LeaveBalance, LeaveType])],
  controllers: [LeaveRequestsController],
  providers: [LeaveRequestsService],
  exports: [LeaveRequestsService],
})
export class LeaveRequestsModule {}
