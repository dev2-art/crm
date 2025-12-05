import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Vendor, VendorStatus } from '../../database/entities/vendor.entity';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
  ) {}

  async create(createVendorDto: CreateVendorDto, userId: number) {
    const lastVendor = await this.vendorRepository
      .createQueryBuilder('vendor')
      .where("vendor.vendorId LIKE 'VEN-%'")
      .orderBy('vendor.id', 'DESC')
      .getOne();

    let nextId = 1;
    if (lastVendor && lastVendor.vendorId) {
      const lastIdNumber = parseInt(lastVendor.vendorId.split('-')[1]);
      nextId = lastIdNumber + 1;
    }

    const vendorId = `VEN-${String(nextId).padStart(4, '0')}`;

    const vendor = this.vendorRepository.create({
      ...createVendorDto,
      vendorId,
      createdBy: userId,
    });

    return await this.vendorRepository.save(vendor);
  }

  async findAll(paginationDto: PaginationDto, filters?: any) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.vendorRepository.createQueryBuilder('vendor');

    if (filters?.vendorType) {
      queryBuilder.andWhere('vendor.vendorType = :vendorType', {
        vendorType: filters.vendorType,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('vendor.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(vendor.vendorName LIKE :search OR vendor.email LIKE :search OR vendor.phone LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    queryBuilder.orderBy(`vendor.${sortBy}`, sortOrder);

    queryBuilder.skip(skip).take(limit);

    const [vendors, total] = await queryBuilder.getManyAndCount();

    return {
      data: vendors,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const vendor = await this.vendorRepository.findOne({
      where: { id },
      relations: ['creator', 'updater'],
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with ID ${id} not found`);
    }

    return vendor;
  }

  async findByVendorId(vendorId: string) {
    const vendor = await this.vendorRepository.findOne({
      where: { vendorId },
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with ID ${vendorId} not found`);
    }

    return vendor;
  }

  async update(id: number, updateVendorDto: UpdateVendorDto, userId: number) {
    const vendor = await this.findOne(id);

    Object.assign(vendor, updateVendorDto);
    vendor.updatedBy = userId;

    return await this.vendorRepository.save(vendor);
  }

  async remove(id: number) {
    const vendor = await this.findOne(id);
    return await this.vendorRepository.remove(vendor);
  }

  async getVendorStats() {
    const total = await this.vendorRepository.count();
    const active = await this.vendorRepository.count({
      where: { status: VendorStatus.ACTIVE },
    });
    const inactive = await this.vendorRepository.count({
      where: { status: VendorStatus.INACTIVE },
    });
    const blacklisted = await this.vendorRepository.count({
      where: { status: VendorStatus.BLACKLISTED },
    });

    return {
      total,
      active,
      inactive,
      blacklisted,
    };
  }
}
