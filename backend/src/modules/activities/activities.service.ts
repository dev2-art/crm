import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, Between } from 'typeorm';
import {
  Activity,
  ActivityStatus,
} from '../../database/entities/activity.entity';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(Activity)
    private activityRepository: Repository<Activity>,
  ) {}

  async create(createActivityDto: CreateActivityDto, userId: number) {
    const activity = this.activityRepository.create({
      ...createActivityDto,
      createdBy: userId,
    });

    if (createActivityDto.baseRate && createActivityDto.markupPercentage) {
      activity.finalRate =
        createActivityDto.baseRate *
        (1 + createActivityDto.markupPercentage / 100);
    }

    return await this.activityRepository.save(activity);
  }

  async findAll(
    paginationDto: PaginationDto,
    filters?: any,
    userRole?: string,
  ) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.activityRepository.createQueryBuilder('activity');

    if (filters?.destination) {
      queryBuilder.andWhere('activity.destination = :destination', {
        destination: filters.destination,
      });
    }

    if (filters?.vendorName) {
      queryBuilder.andWhere('activity.vendorName = :vendorName', {
        vendorName: filters.vendorName,
      });
    }

    if (filters?.category) {
      queryBuilder.andWhere('activity.category = :category', {
        category: filters.category,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('activity.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(activity.activityName LIKE :search OR activity.destination LIKE :search OR activity.vendorName LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    queryBuilder.orderBy(`activity.${sortBy}`, sortOrder);

    queryBuilder.skip(skip).take(limit);

    const [activities, total] = await queryBuilder.getManyAndCount();

    const hideVendorDetails =
      userRole && !['admin', 'manager'].includes(userRole.toLowerCase());

    const data = hideVendorDetails
      ? activities.map((activity) => {
          const { vendorName, ...rest } = activity;
          return { ...rest, vendorName: '***CONFIDENTIAL***' };
        })
      : activities;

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

  async findOne(id: number, userRole?: string) {
    const activity = await this.activityRepository.findOne({
      where: { id },
      relations: ['creator'],
    });

    if (!activity) {
      throw new NotFoundException(`Activity with ID ${id} not found`);
    }

    const hideVendorDetails =
      userRole && !['admin', 'manager'].includes(userRole.toLowerCase());

    if (hideVendorDetails) {
      const { vendorName, ...rest } = activity;
      return { ...rest, vendorName: '***CONFIDENTIAL***' } as any;
    }

    return activity;
  }

  async update(
    id: number,
    updateActivityDto: UpdateActivityDto,
    userId: number,
    userRole?: string,
  ) {
    const activity = await this.activityRepository.findOne({ where: { id } });

    if (!activity) {
      throw new NotFoundException(`Activity with ID ${id} not found`);
    }

    Object.assign(activity, updateActivityDto);

    if (
      'baseRate' in updateActivityDto ||
      'markupPercentage' in updateActivityDto
    ) {
      const baseRate =
        updateActivityDto.baseRate !== undefined
          ? updateActivityDto.baseRate
          : activity.baseRate;
      const markupPercentage =
        updateActivityDto.markupPercentage !== undefined
          ? updateActivityDto.markupPercentage
          : activity.markupPercentage;
      activity.finalRate = baseRate * (1 + markupPercentage / 100);
    }

    const savedActivity = await this.activityRepository.save(activity);

    return this.findOne(savedActivity.id, userRole);
  }

  async remove(id: number) {
    const activity = await this.activityRepository.findOne({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`Activity with ID ${id} not found`);
    }
    return await this.activityRepository.remove(activity);
  }

  async getActivityStats() {
    const total = await this.activityRepository.count();
    const active = await this.activityRepository.count({
      where: { status: ActivityStatus.ACTIVE },
    });

    const today = new Date();
    const fifteenDaysFromNow = new Date();
    fifteenDaysFromNow.setDate(today.getDate() + 15);

    const expiringSoon = await this.activityRepository.count({
      where: {
        rateValidTill: Between(today, fifteenDaysFromNow),
      },
    });

    const expired = await this.activityRepository.count({
      where: {
        rateValidTill: LessThan(today),
      },
    });

    const totalVendors = await this.activityRepository
      .createQueryBuilder('activity')
      .select('COUNT(DISTINCT activity.vendorName)', 'count')
      .getRawOne();

    const totalDestinations = await this.activityRepository
      .createQueryBuilder('activity')
      .select('COUNT(DISTINCT activity.destination)', 'count')
      .getRawOne();

    return {
      total,
      active,
      expiringSoon,
      expired,
      totalVendors: parseInt(totalVendors.count),
      totalDestinations: parseInt(totalDestinations.count),
    };
  }

  async getDestinations() {
    const destinations = await this.activityRepository
      .createQueryBuilder('activity')
      .select('DISTINCT activity.destination', 'destination')
      .getRawMany();

    return destinations.map((d) => d.destination);
  }

  async getVendors() {
    const vendors = await this.activityRepository
      .createQueryBuilder('activity')
      .select('DISTINCT activity.vendorName', 'vendorName')
      .getRawMany();

    return vendors.map((v) => v.vendorName);
  }
}
