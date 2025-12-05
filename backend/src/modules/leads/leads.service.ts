import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead, LeadStatus } from '../../database/entities/lead.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../database/entities/user.entity';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
  ) {}

  async create(createLeadDto: CreateLeadDto, userId: number) {
    const lead = this.leadRepository.create({
      ...createLeadDto,
      createdBy: userId,
      assignedTo: createLeadDto.assignedTo || userId,
    });

    return await this.leadRepository.save(lead);
  }

  async findAll(paginationDto: PaginationDto, filters: any, user: any) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.leadRepository
      .createQueryBuilder('lead')
      .leftJoinAndSelect('lead.assignedUser', 'assignedUser')
      .leftJoinAndSelect('lead.creator', 'creator');

    if (user.role !== UserRole.ADMIN) {
      queryBuilder.andWhere('lead.assignedTo = :userId', { userId: user.id });
    }

    if (filters?.status) {
      queryBuilder.andWhere('lead.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.priority) {
      queryBuilder.andWhere('lead.priority = :priority', {
        priority: filters.priority,
      });
    }

    if (filters?.assignedTo) {
      queryBuilder.andWhere('lead.assignedTo = :assignedTo', {
        assignedTo: filters.assignedTo,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(lead.name LIKE :search OR lead.email LIKE :search OR lead.mobile LIKE :search OR lead.destination LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    queryBuilder.orderBy(`lead.${sortBy}`, sortOrder);

    queryBuilder.skip(skip).take(limit);

    const [leads, total] = await queryBuilder.getManyAndCount();

    return {
      data: leads,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, user: any) {
    const lead = await this.leadRepository.findOne({
      where: { id },
      relations: ['assignedUser', 'creator', 'updater'],
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    if (user.role !== UserRole.ADMIN && lead.assignedTo !== user.id) {
      throw new ForbiddenException('You can only view your assigned leads');
    }

    return lead;
  }

  async update(id: number, updateLeadDto: UpdateLeadDto, user: any) {
    const lead = await this.findOne(id, user);

    if (user.role !== UserRole.ADMIN && lead.assignedTo !== user.id) {
      throw new ForbiddenException('You can only update your assigned leads');
    }

    Object.assign(lead, updateLeadDto);
    lead.updatedBy = user.id;
    lead.lastActivityAt = new Date();

    return await this.leadRepository.save(lead);
  }

  async remove(id: number, user: any) {
    const lead = await this.findOne(id, user);

    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only administrators can delete leads');
    }

    return await this.leadRepository.remove(lead);
  }

  async getLeadStats(user: any) {
    const queryBuilder = this.leadRepository.createQueryBuilder('lead');

    if (user.role !== UserRole.ADMIN) {
      queryBuilder.andWhere('lead.assignedTo = :userId', { userId: user.id });
    }

    const total = await queryBuilder.getCount();

    const newLeads = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.NEW })
      .getCount();

    const contacted = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.CONTACTED })
      .getCount();

    const qualified = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.QUALIFIED })
      .getCount();

    const converted = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.CONVERTED })
      .getCount();

    const lost = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.LOST })
      .getCount();

    const followUp = await queryBuilder
      .clone()
      .andWhere('lead.status = :status', { status: LeadStatus.FOLLOW_UP })
      .getCount();

    return {
      total,
      new: newLeads,
      contacted,
      qualified,
      converted,
      lost,
      followUp,
      conversionRate: total > 0 ? ((converted / total) * 100).toFixed(2) : 0,
    };
  }

  async assignLead(leadId: number, assignedTo: number, user: any) {
    const lead = await this.findOne(leadId, user);

    if (user.role !== UserRole.ADMIN && user.role !== UserRole.MANAGER) {
      throw new ForbiddenException(
        'Only administrators and managers can reassign leads',
      );
    }

    lead.assignedTo = assignedTo;
    lead.updatedBy = user.id;
    lead.lastActivityAt = new Date();

    return await this.leadRepository.save(lead);
  }
}
