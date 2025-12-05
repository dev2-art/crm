import { Module } from '@nestjs/common';
import { HrService } from './hr.service';
import { HrController } from './hr.controller';
import { EmployeesModule } from '../employees/employees.module';
import { LeavesModule } from '../leaves/leaves.module';
import { AttendanceModule } from '../attendance/attendance.module';

@Module({
  imports: [EmployeesModule, LeavesModule, AttendanceModule],
  controllers: [HrController],
  providers: [HrService],
})
export class HrModule {}
