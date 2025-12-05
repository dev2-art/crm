import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  LeaveRequest,
  LeaveStatus,
} from '../../database/entities/leave-request.entity';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { ListLeavesDto } from './dto/list-leaves.dto';

@Injectable()
export class LeavesService {
  constructor(
    @InjectRepository(LeaveRequest)
    private leavesRepository: Repository<LeaveRequest>,
  ) {}

  async create(createLeaveDto: CreateLeaveDto): Promise<LeaveRequest> {
    const leave = this.leavesRepository.create({
      ...createLeaveDto,
      status: LeaveStatus.PENDING,
    });
    return await this.leavesRepository.save(leave);
  }

  async findAll(listDto: ListLeavesDto) {
    const { page = 1, limit = 20, status, empId } = listDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.leavesRepository
      .createQueryBuilder('leave')
      .leftJoinAndSelect('leave.employee', 'employee');

    if (status) {
      queryBuilder.andWhere('leave.status = :status', { status });
    }

    if (empId) {
      queryBuilder.andWhere('leave.empId = :empId', { empId });
    }

    queryBuilder.skip(skip).take(limit);

    queryBuilder.orderBy('leave.createdAt', 'DESC');

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<LeaveRequest> {
    const leave = await this.leavesRepository.findOne({
      where: { id },
      relations: ['employee'],
    });
    if (!leave) {
      throw new NotFoundException(`Leave request with ID ${id} not found`);
    }
    return leave;
  }

  async updateStatus(
    id: number,
    updateDto: UpdateLeaveStatusDto,
    userId: number,
  ): Promise<LeaveRequest> {
    const leave = await this.findOne(id);

    if (
      leave.status === LeaveStatus.APPROVED &&
      updateDto.status === LeaveStatus.REJECTED
    ) {
      throw new BadRequestException('Cannot reject an already approved leave');
    }

    if (
      leave.status === LeaveStatus.REJECTED &&
      updateDto.status === LeaveStatus.APPROVED
    ) {
      throw new BadRequestException('Cannot approve an already rejected leave');
    }

    leave.status = updateDto.status;

    if (
      updateDto.status === LeaveStatus.APPROVED ||
      updateDto.status === LeaveStatus.REJECTED
    ) {
      leave.approvedBy = userId;
      leave.approvedAt = new Date();
    }

    return await this.leavesRepository.save(leave);
  }

  async countPending(): Promise<number> {
    return await this.leavesRepository.count({
      where: { status: LeaveStatus.PENDING },
    });
  }
}
