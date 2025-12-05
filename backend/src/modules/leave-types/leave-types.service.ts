import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaveType } from '../../database/entities/leave-type.entity';

@Injectable()
export class LeaveTypesService {
  constructor(
    @InjectRepository(LeaveType)
    private leaveTypesRepository: Repository<LeaveType>,
  ) {}

  async findAll(): Promise<LeaveType[]> {
    return await this.leaveTypesRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findActive(): Promise<LeaveType[]> {
    return await this.leaveTypesRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number): Promise<LeaveType> {
    const leaveType = await this.leaveTypesRepository.findOne({
      where: { id },
    });
    if (!leaveType) {
      throw new NotFoundException(`Leave type with ID ${id} not found`);
    }
    return leaveType;
  }

  async seedDefaultLeaveTypes(): Promise<void> {
    const existingTypes = await this.leaveTypesRepository.count();
    if (existingTypes > 0) {
      return;
    }

    const defaultTypes = [
      {
        code: 'CL',
        name: 'Casual Leave',
        description:
          '10 days per year, 1 day per month cap, max 3 consecutive days',
        daysPerYear: 10,
        maxConsecutiveDays: 3,
        advanceNoticeDays: 1,
        requiresDocument: false,
        isPaid: true,
        canCarryForward: false,
        isActive: true,
      },
      {
        code: 'SL',
        name: 'Sick Leave',
        description: '7 days per year, medical certificate required',
        daysPerYear: 7,
        advanceNoticeDays: 0,
        requiresDocument: true,
        isPaid: true,
        canCarryForward: false,
        isActive: true,
      },
      {
        code: 'PL',
        name: 'Privilege Leave',
        description:
          '15 days per year, 7 days advance notice, can be carried forward',
        daysPerYear: 15,
        advanceNoticeDays: 7,
        requiresDocument: false,
        isPaid: true,
        canCarryForward: true,
        isActive: true,
      },
      {
        code: 'ML',
        name: 'Maternity Leave',
        description: '180 days',
        daysPerYear: 180,
        advanceNoticeDays: 30,
        requiresDocument: true,
        isPaid: true,
        canCarryForward: false,
        isActive: true,
      },
      {
        code: 'PTL',
        name: 'Paternity Leave',
        description: '15 days',
        daysPerYear: 15,
        advanceNoticeDays: 7,
        requiresDocument: true,
        isPaid: true,
        canCarryForward: false,
        isActive: true,
      },
    ];

    for (const type of defaultTypes) {
      const leaveType = this.leaveTypesRepository.create(type);
      await this.leaveTypesRepository.save(leaveType);
    }
  }
}
