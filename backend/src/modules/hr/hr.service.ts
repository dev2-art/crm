import { Injectable } from '@nestjs/common';
import { EmployeesService } from '../employees/employees.service';
import { LeavesService } from '../leaves/leaves.service';
import { AttendanceService } from '../attendance/attendance.service';

@Injectable()
export class HrService {
  constructor(
    private employeesService: EmployeesService,
    private leavesService: LeavesService,
    private attendanceService: AttendanceService,
  ) {}

  async getKpis() {
    const [totalEmployees, presentToday, pendingLeaves, averageSalary] =
      await Promise.all([
        this.employeesService.count(),
        this.attendanceService.getPresentCount(),
        this.leavesService.countPending(),
        this.employeesService.getAverageSalary(),
      ]);

    return {
      totalEmployees,
      presentToday,
      pendingLeaves,
      averageSalary: Math.round(averageSalary),
    };
  }
}
