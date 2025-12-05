import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AttendanceLog,
  AttendanceStatus,
} from '../../database/entities/attendance-log.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceLog)
    private attendanceRepository: Repository<AttendanceLog>,
  ) {}

  async getTodayAttendance() {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const records = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.employee', 'employee')
      .where('attendance.date = :today', { today })
      .orderBy('attendance.checkIn', 'ASC')
      .getMany();

    const presentCount = records.filter(
      (r) =>
        r.status === AttendanceStatus.PRESENT ||
        r.status === AttendanceStatus.LATE,
    ).length;

    const totalEmployees = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .where('attendance.date = :today', { today })
      .getCount();

    const percentage =
      totalEmployees > 0
        ? Math.round((presentCount / totalEmployees) * 100)
        : 0;

    return {
      date: today,
      presentCount,
      totalEmployees,
      percentage,
      records: records.map((r) => ({
        empId: r.empId,
        name: r.employee?.name,
        empCode: r.employee?.empCode,
        department: r.employee?.department,
        status: r.status,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
      })),
    };
  }

  async getPresentCount(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    return await this.attendanceRepository
      .createQueryBuilder('attendance')
      .where('attendance.date = :today', { today })
      .andWhere('attendance.status IN (:...statuses)', {
        statuses: [AttendanceStatus.PRESENT, AttendanceStatus.LATE],
      })
      .getCount();
  }
}
