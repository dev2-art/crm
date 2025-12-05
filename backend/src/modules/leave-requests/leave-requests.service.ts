import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import {
  LeaveRequest,
  LeaveStatus,
} from '../../database/entities/leave-request.entity';
import { LeaveBalance } from '../../database/entities/leave-balance.entity';
import { LeaveType } from '../../database/entities/leave-type.entity';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';

@Injectable()
export class LeaveRequestsService {
  constructor(
    @InjectRepository(LeaveRequest)
    private leaveRequestsRepository: Repository<LeaveRequest>,
    @InjectRepository(LeaveBalance)
    private leaveBalancesRepository: Repository<LeaveBalance>,
    @InjectRepository(LeaveType)
    private leaveTypesRepository: Repository<LeaveType>,
  ) {}

  async create(
    createLeaveRequestDto: CreateLeaveRequestDto,
    userId: number,
  ): Promise<LeaveRequest> {
    const { startDate, endDate, leaveTypeId, employeeId } =
      createLeaveRequestDto;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = this.calculateWorkingDays(start, end);

    if (days <= 0) {
      throw new BadRequestException('End date must be after start date');
    }

    const year = start.getFullYear();
    const balance = await this.leaveBalancesRepository.findOne({
      where: { employeeId, leaveTypeId, year },
    });

    if (!balance) {
      await this.initializeLeaveBalance(employeeId, leaveTypeId, year);
    }

    const leaveRequest = this.leaveRequestsRepository.create({
      empId: employeeId,
      leaveType: createLeaveRequestDto.leaveTypeId as any,
      startDate: start,
      endDate: end,
      days,
      reason: createLeaveRequestDto.reason,
      status: LeaveStatus.PENDING,
    });

    const saved = await this.leaveRequestsRepository.save(leaveRequest);

    await this.updateLeaveBalance(employeeId, leaveTypeId, year);

    return saved;
  }

  async findAll(filters?: {
    employeeId?: number;
    status?: LeaveStatus;
  }): Promise<LeaveRequest[]> {
    const query = this.leaveRequestsRepository
      .createQueryBuilder('lr')
      .leftJoinAndSelect('lr.employee', 'employee')
      .orderBy('lr.createdAt', 'DESC');

    if (filters?.employeeId) {
      query.andWhere('lr.empId = :employeeId', {
        employeeId: filters.employeeId,
      });
    }

    if (filters?.status) {
      query.andWhere('lr.status = :status', { status: filters.status });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<LeaveRequest> {
    const leaveRequest = await this.leaveRequestsRepository.findOne({
      where: { id },
      relations: ['employee'],
    });

    if (!leaveRequest) {
      throw new NotFoundException(`Leave request with ID ${id} not found`);
    }

    return leaveRequest;
  }

  async update(
    id: number,
    updateLeaveRequestDto: UpdateLeaveRequestDto,
    userId: number,
  ): Promise<LeaveRequest> {
    const leaveRequest = await this.findOne(id);

    if (updateLeaveRequestDto.status === LeaveStatus.APPROVED) {
      leaveRequest.approvedBy = userId;
      leaveRequest.approvedAt = new Date();
    }

    Object.assign(leaveRequest, updateLeaveRequestDto);
    const saved = await this.leaveRequestsRepository.save(leaveRequest);

    await this.updateLeaveBalance(
      leaveRequest.empId,
      leaveRequest.leaveType as any,
      leaveRequest.startDate.getFullYear(),
    );

    return saved;
  }

  async getLeaveBalance(
    employeeId: number,
    year: number,
  ): Promise<LeaveBalance[]> {
    return await this.leaveBalancesRepository.find({
      where: { employeeId, year },
      relations: ['leaveType'],
    });
  }

  private async initializeLeaveBalance(
    employeeId: number,
    leaveTypeId: number,
    year: number,
  ): Promise<void> {
    const leaveType = await this.leaveTypesRepository.findOne({
      where: { id: leaveTypeId },
    });
    if (!leaveType) {
      throw new NotFoundException(
        `Leave type with ID ${leaveTypeId} not found`,
      );
    }

    const balance = this.leaveBalancesRepository.create({
      employeeId,
      leaveTypeId,
      year,
      totalAllocated: leaveType.daysPerYear,
      used: 0,
      pending: 0,
      available: leaveType.daysPerYear,
    });

    await this.leaveBalancesRepository.save(balance);
  }

  private async updateLeaveBalance(
    employeeId: number,
    leaveTypeId: number,
    year: number,
  ): Promise<void> {
    const requests = await this.leaveRequestsRepository
      .createQueryBuilder('lr')
      .where('lr.empId = :employeeId', { employeeId })
      .andWhere('lr.startDate >= :startDate', {
        startDate: new Date(`${year}-01-01`),
      })
      .andWhere('lr.startDate <= :endDate', {
        endDate: new Date(`${year}-12-31`),
      })
      .getMany();

    const used = requests
      .filter((r) => r.status === LeaveStatus.APPROVED)
      .reduce((sum, r) => sum + (r.days || 0), 0);

    const pending = requests
      .filter((r) => r.status === LeaveStatus.PENDING)
      .reduce((sum, r) => sum + (r.days || 0), 0);

    const balance = await this.leaveBalancesRepository.findOne({
      where: { employeeId, leaveTypeId, year },
    });

    if (balance) {
      balance.used = used;
      balance.pending = pending;
      balance.available = Number(balance.totalAllocated) - used - pending;
      await this.leaveBalancesRepository.save(balance);
    }
  }

  private calculateWorkingDays(startDate: Date, endDate: Date): number {
    let count = 0;
    const current = new Date(startDate);

    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  }
}
