import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../../database/entities/department.entity';
import { Employee } from '../../database/entities/employee.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private departmentsRepository: Repository<Department>,
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
  ) {}

  async create(
    createDepartmentDto: CreateDepartmentDto,
    companyId: number,
  ): Promise<Department> {
    const departments = await this.departmentsRepository.find({
      where: { companyId },
      order: { id: 'DESC' },
      take: 1,
    });

    const lastDepartment = departments[0];

    let nextNumber = 1;
    if (lastDepartment && lastDepartment.code) {
      const match = lastDepartment.code.match(/DPT(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    const code = `DPT${nextNumber.toString().padStart(4, '0')}`;

    const department = this.departmentsRepository.create({
      ...createDepartmentDto,
      companyId,
      code,
    });
    return await this.departmentsRepository.save(department);
  }

  async findAll(companyId: number): Promise<any[]> {
    const departments = await this.departmentsRepository
      .createQueryBuilder('dept')
      .leftJoinAndSelect('dept.hod', 'hod')
      .leftJoin(Employee, 'emp', 'emp.department_id = dept.id')
      .where('dept.company_id = :companyId', { companyId })
      .select([
        'dept.id',
        'dept.code',
        'dept.name',
        'dept.description',
        'dept.hodId',
        'dept.isActive',
        'dept.createdAt',
        'dept.updatedAt',
        'hod.id',
        'hod.name',
        'hod.empCode',
      ])
      .addSelect('COUNT(emp.id)', 'employeeCount')
      .addSelect('COALESCE(AVG(emp.salary), 0)', 'avgSalary')
      .groupBy('dept.id')
      .addGroupBy('hod.id')
      .addGroupBy('hod.name')
      .addGroupBy('hod.empCode')
      .orderBy('dept.name', 'ASC')
      .getRawAndEntities();

    return departments.entities.map((dept, index) => ({
      ...dept,
      employeeCount: parseInt(departments.raw[index].employeeCount) || 0,
      avgSalary: parseFloat(departments.raw[index].avgSalary) || 0,
    }));
  }

  async findActive(companyId: number): Promise<Department[]> {
    return await this.departmentsRepository.find({
      where: { companyId, isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number, companyId: number): Promise<Department> {
    const department = await this.departmentsRepository.findOne({
      where: { id, companyId },
    });
    if (!department) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }
    return department;
  }

  async update(
    id: number,
    updateDepartmentDto: UpdateDepartmentDto,
    companyId: number,
  ): Promise<Department> {
    const department = await this.findOne(id, companyId);

    if (updateDepartmentDto.hodId) {
      const hod = await this.employeesRepository.findOne({
        where: { id: updateDepartmentDto.hodId },
      });
      if (!hod) {
        throw new NotFoundException(
          `Employee with ID ${updateDepartmentDto.hodId} not found`,
        );
      }
    }

    Object.assign(department, updateDepartmentDto);
    return await this.departmentsRepository.save(department);
  }

  async remove(id: number, companyId: number): Promise<void> {
    const department = await this.findOne(id, companyId);
    await this.departmentsRepository.remove(department);
  }
}
