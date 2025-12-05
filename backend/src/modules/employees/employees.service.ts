import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike, DataSource } from 'typeorm';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { Employee } from '../../database/entities/employee.entity';
import {
  EmployeeAddress,
  AddressType,
} from '../../database/entities/employee-address.entity';
import { EmployeeBankAccount } from '../../database/entities/employee-bank-account.entity';
import { EmployeePosition } from '../../database/entities/employee-position.entity';
import { Department } from '../../database/entities/department.entity';
import { HRRole } from '../../database/entities/hr-role.entity';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { ListEmployeesDto } from './dto/list-employees.dto';
import { GenerateCredentialsDto } from './dto/generate-credentials.dto';
import { AuditService } from '../audit/audit.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
    @InjectRepository(EmployeeAddress)
    private addressesRepository: Repository<EmployeeAddress>,
    @InjectRepository(EmployeeBankAccount)
    private bankAccountsRepository: Repository<EmployeeBankAccount>,
    @InjectRepository(EmployeePosition)
    private positionsRepository: Repository<EmployeePosition>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(HRRole)
    private hrRoleRepository: Repository<HRRole>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(CompanyRole)
    private companyRoleRepository: Repository<CompanyRole>,
    private auditService: AuditService,
    private usersService: UsersService,
    private dataSource: DataSource,
  ) {}

  async create(
    createEmployeeDto: CreateEmployeeDto,
    userId?: number,
    companyId?: number,
  ): Promise<Employee> {
    const existingByEmail = await this.employeesRepository.findOne({
      where: { email: createEmployeeDto.email },
    });
    if (existingByEmail) {
      throw new ConflictException('Email already exists');
    }

    const { presentAddress, permanentAddress, bankAccount, ...employeeData } =
      createEmployeeDto as any;

    const resolvedCompanyId = companyId ?? (createEmployeeDto as any).companyId;
    if (!resolvedCompanyId) {
      throw new ConflictException('companyId is required');
    }
    employeeData.companyId = resolvedCompanyId;

    if (!employeeData.empCode) {
      const seqResult = await this.employeesRepository.query(
        `INSERT INTO employee_code_sequences (company_id, last_number)
         VALUES ($1, 1)
         ON CONFLICT (company_id) DO UPDATE
         SET last_number = employee_code_sequences.last_number + 1,
             updated_at = CURRENT_TIMESTAMP
         RETURNING last_number`,
        [resolvedCompanyId],
      );
      const nextNum = Number(seqResult?.[0]?.last_number) || 1;
      employeeData.empCode = `EMP${String(nextNum).padStart(4, '0')}`;
      console.log(`[EMPLOYEE-CREATE] Generated empCode: ${employeeData.empCode} for company ${resolvedCompanyId}`);
    }

    const nameParts = [
      employeeData.firstName,
      employeeData.middleName,
      employeeData.lastName,
    ].filter(Boolean);
    employeeData.name = nameParts.join(' ');

    if (employeeData.departmentId) {
      const department = await this.departmentRepository.findOne({
        where: { id: employeeData.departmentId },
      });
      if (department) {
        employeeData.department = department.name;
      }
    }

    if (employeeData.roleId) {
      const role = await this.hrRoleRepository.findOne({
        where: { id: employeeData.roleId },
      });
      if (role) {
        employeeData.designation = role.name;
      }
    }

    const employee = this.employeesRepository.create(employeeData) as unknown as Employee;
    console.log(`[EMPLOYEE-CREATE] Before save - empCode: ${employee.empCode}, companyId: ${employee.companyId}`);
    const savedEmployee = await this.employeesRepository.save(employee);
    console.log(`[EMPLOYEE-CREATE] After save - ID: ${savedEmployee.id}, empCode: ${savedEmployee.empCode}`);

    if (presentAddress) {
      const address = this.addressesRepository.create({
        employeeId: savedEmployee.id,
        companyId: savedEmployee.companyId,
        type: AddressType.PRESENT,
        ...presentAddress,
      });
      await this.addressesRepository.save(address);
    }

    if (permanentAddress) {
      const address = this.addressesRepository.create({
        employeeId: savedEmployee.id,
        companyId: savedEmployee.companyId,
        type: AddressType.PERMANENT,
        ...permanentAddress,
      });
      await this.addressesRepository.save(address);
    }

    if (bankAccount) {
      const bank = this.bankAccountsRepository.create({
        employeeId: savedEmployee.id,
        companyId: savedEmployee.companyId,
        ...bankAccount,
        isPrimary: true,
      });
      await this.bankAccountsRepository.save(bank);
    }

    if (savedEmployee.departmentId && savedEmployee.roleId) {
      const position = this.positionsRepository.create({
        employeeId: savedEmployee.id,
        departmentId: savedEmployee.departmentId,
        roleId: savedEmployee.roleId,
        companyId: savedEmployee.companyId,
        startDate: savedEmployee.hireDate,
        changeReason: 'Initial hire',
        changedBy: userId,
      } as any);
      await this.positionsRepository.save(position);
    }

    if (userId) {
      await this.auditService.log(
        'EMPLOYEE_CREATED',
        userId,
        savedEmployee.id,
        null,
        savedEmployee,
        { source: 'HR Dashboard' },
      );
    }

    const result = await this.employeesRepository.findOne({
      where: { id: savedEmployee.id },
      relations: ['addresses', 'bankAccounts', 'departmentEntity', 'hrRole'],
    });
    return result || savedEmployee;
  }

  async findAll(listDto: ListEmployeesDto, companyId?: number) {
    const { page = 1, limit = 20, department, status, q } = listDto;
    const skip = (page - 1) * limit;

    const queryBuilder =
      this.employeesRepository.createQueryBuilder('employee')
        .leftJoinAndSelect('employee.user', 'user');

    if (companyId) {
      queryBuilder.andWhere('employee.companyId = :companyId', { companyId });
    }

    if (department) {
      queryBuilder.andWhere('employee.department = :department', {
        department,
      });
    }

    if (status) {
      queryBuilder.andWhere('employee.status = :status', { status });
    }

    if (q) {
      queryBuilder.andWhere(
        '(employee.name ILIKE :search OR employee.email ILIKE :search OR employee.empCode ILIKE :search)',
        { search: `%${q}%` },
      );
    }

    queryBuilder.skip(skip).take(limit);

    queryBuilder.orderBy('employee.createdAt', 'DESC');

    const [employees, total] = await queryBuilder.getManyAndCount();

    const data = employees.map((emp) => ({
      ...emp,
      userId: emp.userId,
      loginEmail: emp.user?.email || null,
      credentialStatus: emp.userId
        ? emp.user?.isActive
          ? 'active'
          : 'suspended'
        : 'none',
    }));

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

  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeesRepository.findOne({
      where: { id },
      relations: [
        'addresses',
        'bankAccounts',
        'departmentEntity',
        'hrRole',
        'documents',
        'positions',
      ],
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
    return employee;
  }

  async update(
    id: number,
    updateEmployeeDto: UpdateEmployeeDto,
    userId?: number,
  ): Promise<Employee> {
    const employee = await this.findOne(id);
    const beforeState = { ...employee };

    if (updateEmployeeDto.email && updateEmployeeDto.email !== employee.email) {
      const existingByEmail = await this.employeesRepository.findOne({
        where: { email: updateEmployeeDto.email },
      });
      if (existingByEmail) {
        throw new ConflictException('Email already exists');
      }
    }

    const { presentAddress, permanentAddress, bankAccount, ...employeeData } =
      updateEmployeeDto as any;

    const departmentChanged =
      (updateEmployeeDto as any).departmentId &&
      (updateEmployeeDto as any).departmentId !== employee.departmentId;
    const roleChanged =
      (updateEmployeeDto as any).roleId &&
      (updateEmployeeDto as any).roleId !== employee.roleId;

    if (departmentChanged || roleChanged) {
      const currentPosition = await this.positionsRepository.findOne({
        where: { employeeId: id, endDate: null as any },
        order: { startDate: 'DESC' },
      });

      if (currentPosition) {
        currentPosition.endDate = new Date();
        await this.positionsRepository.save(currentPosition);
      }

      const newPosition = this.positionsRepository.create({
        employeeId: id,
        departmentId:
          (updateEmployeeDto as any).departmentId || employee.departmentId,
        roleId: (updateEmployeeDto as any).roleId || employee.roleId,
        companyId: employee.companyId,
        startDate: new Date(),
        changeReason: 'Position change',
        changedBy: userId,
      });
      await this.positionsRepository.save(newPosition);
    }

    if (presentAddress) {
      await this.addressesRepository.upsert(
        {
          employeeId: id,
          type: AddressType.PRESENT,
          ...presentAddress,
        },
        ['employeeId', 'type'],
      );
    }

    if (permanentAddress) {
      await this.addressesRepository.upsert(
        {
          employeeId: id,
          type: AddressType.PERMANENT,
          ...permanentAddress,
        },
        ['employeeId', 'type'],
      );
    }

    if (bankAccount) {
      const existingBank = await this.bankAccountsRepository.findOne({
        where: { employeeId: id, isPrimary: true },
      });

      if (existingBank) {
        Object.assign(existingBank, bankAccount);
        await this.bankAccountsRepository.save(existingBank);
      } else {
        const newBank = this.bankAccountsRepository.create({
          employeeId: id,
          ...bankAccount,
          isPrimary: true,
        });
        await this.bankAccountsRepository.save(newBank);
      }
    }

    Object.assign(employee, employeeData);
    const updatedEmployee = await this.employeesRepository.save(employee);

    if (userId) {
      await this.auditService.log(
        'EMPLOYEE_UPDATED',
        userId,
        id,
        beforeState,
        updatedEmployee,
        { source: 'HR Dashboard' },
      );
    }

    return await this.findOne(id);
  }

  async remove(id: number, userId?: number): Promise<void> {
    const employee = await this.findOne(id);

    if (userId) {
      await this.auditService.log(
        'EMPLOYEE_DELETED',
        userId,
        id,
        employee,
        null,
        { source: 'HR Dashboard' },
      );
    }

    await this.employeesRepository.remove(employee);
  }

  async count(): Promise<number> {
    return await this.employeesRepository.count();
  }

  async getAverageSalary(): Promise<number> {
    const result = await this.employeesRepository
      .createQueryBuilder('employee')
      .select('AVG(employee.salary)', 'average')
      .getRawOne();
    return parseFloat(result.average) || 0;
  }

  private generateSecurePassword(): string {
    const length = 12;
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const digits = '0123456789';
    const special = '!@#$%^&*';
    const all = uppercase + lowercase + digits + special;

    let password = '';
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += digits[Math.floor(Math.random() * digits.length)];
    password += special[Math.floor(Math.random() * special.length)];

    for (let i = password.length; i < length; i++) {
      password += all[Math.floor(Math.random() * all.length)];
    }

    return password
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('');
  }

  async generateCredentials(
    employeeId: number,
    generateDto: GenerateCredentialsDto,
    actorUserId: number,
    companyId: number,
  ): Promise<any> {
    const employee = await this.employeesRepository.findOne({
      where: { id: employeeId, companyId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (employee.userId) {
      throw new ConflictException('Employee already has login credentials');
    }

    const loginEmail = generateDto.email || employee.email;
    if (!loginEmail) {
      throw new BadRequestException(
        'Employee email is required. Please provide an email address.',
      );
    }

    const existingUser = await this.userRepository.findOne({
      where: { email: loginEmail },
    });

    if (existingUser) {
      throw new ConflictException(
        'Email already in use. Please provide a different email address.',
      );
    }

    const tempPassword = this.generateSecurePassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    let companyRoleId: number | null = null;
    if (employee.roleId) {
      const hrRole = await this.hrRoleRepository.findOne({
        where: { id: employee.roleId },
      });

      if (hrRole) {
        const companyRole = await this.companyRoleRepository.findOne({
          where: { name: hrRole.name, companyId },
        });

        if (companyRole) {
          companyRoleId = companyRole.id;
        }
      }
    }

    const userData = {
      name: employee.name,
      email: loginEmail,
      employeeId: employee.id,
      departmentId: employee.departmentId,
      roleId: companyRoleId,
      isActive: true,
    };

    const createdUser = await this.usersService.create(
      companyId,
      userData as any,
      actorUserId,
    );

    await this.userRepository.update(createdUser.id, {
      password: hashedPassword,
      isTemporaryPassword: true,
    });

    employee.userId = createdUser.id;
    await this.employeesRepository.save(employee);

    await this.auditService.log(
      'EMPLOYEE_CREDENTIALS_GENERATED',
      actorUserId,
      employeeId,
      null,
      {
        userId: createdUser.id,
        loginEmail,
        companyRoleId,
      },
      { source: 'Employee Credential Management' },
    );

    return {
      userId: createdUser.id,
      loginEmail,
      tempPassword,
      credentialStatus: 'active',
    };
  }

  async resetCredentials(
    employeeId: number,
    actorUserId: number,
    companyId: number,
  ): Promise<any> {
    const employee = await this.employeesRepository.findOne({
      where: { id: employeeId, companyId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!employee.userId) {
      throw new BadRequestException(
        'Employee does not have login credentials. Please generate credentials first.',
      );
    }

    const user = await this.userRepository.findOne({
      where: { id: employee.userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User account not found');
    }

    const tempPassword = this.generateSecurePassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    user.password = hashedPassword;
    user.isTemporaryPassword = true;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    await this.userRepository.save(user);

    await this.auditService.log(
      'EMPLOYEE_CREDENTIALS_RESET',
      actorUserId,
      employeeId,
      null,
      {
        userId: user.id,
        loginEmail: user.email,
      },
      { source: 'Employee Credential Management' },
    );

    return {
      tempPassword,
      loginEmail: user.email,
    };
  }

  async suspendCredentials(
    employeeId: number,
    actorUserId: number,
    companyId: number,
  ): Promise<any> {
    const employee = await this.employeesRepository.findOne({
      where: { id: employeeId, companyId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!employee.userId) {
      throw new BadRequestException(
        'Employee does not have login credentials.',
      );
    }

    await this.usersService.deactivate(companyId, employee.userId, actorUserId);

    await this.auditService.log(
      'EMPLOYEE_CREDENTIALS_SUSPENDED',
      actorUserId,
      employeeId,
      null,
      {
        userId: employee.userId,
      },
      { source: 'Employee Credential Management' },
    );

    return {
      credentialStatus: 'suspended',
    };
  }

  async reactivateCredentials(
    employeeId: number,
    actorUserId: number,
    companyId: number,
  ): Promise<any> {
    const employee = await this.employeesRepository.findOne({
      where: { id: employeeId, companyId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!employee.userId) {
      throw new BadRequestException(
        'Employee does not have login credentials.',
      );
    }

    await this.usersService.activate(companyId, employee.userId, actorUserId);

    await this.auditService.log(
      'EMPLOYEE_CREDENTIALS_REACTIVATED',
      actorUserId,
      employeeId,
      null,
      {
        userId: employee.userId,
      },
      { source: 'Employee Credential Management' },
    );

    return {
      credentialStatus: 'active',
    };
  }
}
