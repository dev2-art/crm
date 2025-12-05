import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { Module } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { Department } from '../../database/entities/department.entity';
import {
  Employee,
  EmployeeStatus,
} from '../../database/entities/employee.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { AuditLog, AuditScope } from '../../database/entities/audit-log.entity';
import { HRRole } from '../../database/entities/hr-role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CompanyRole)
    private readonly companyRoleRepository: Repository<CompanyRole>,
    @InjectRepository(UserRoleAssignment)
    private readonly userRoleAssignmentRepository: Repository<UserRoleAssignment>,
    @InjectRepository(UserModuleException)
    private readonly userModuleExceptionRepository: Repository<UserModuleException>,
    @InjectRepository(UserFeatureException)
    private readonly userFeatureExceptionRepository: Repository<UserFeatureException>,
    @InjectRepository(CompanyModule)
    private readonly companyModuleRepository: Repository<CompanyModule>,
    @InjectRepository(CompanyFeature)
    private readonly companyFeatureRepository: Repository<CompanyFeature>,
    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
    @InjectRepository(Feature)
    private readonly featureRepository: Repository<Feature>,
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(RolePermissionNew)
    private readonly rolePermissionRepository: Repository<RolePermissionNew>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
    @InjectRepository(HRRole)
    private readonly hrRoleRepository: Repository<HRRole>,
  ) {}

  async create(
    companyId: number,
    createUserDto: CreateUserDto,
    actorUserId: number,
  ): Promise<any> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const tempPassword =
      createUserDto.password ||
      crypto.randomBytes(12).toString('base64').slice(0, 16);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = this.userRepository.create({
      companyId,
      name: createUserDto.name,
      email: createUserDto.email,
      password: hashedPassword,
      mobile: createUserDto.phone,
      departmentId: createUserDto.departmentId,
      isSystemOwner: false,
      isTenantAdmin: false,
      isTemporaryPassword: !createUserDto.password,
      isActive:
        createUserDto.isActive !== undefined ? createUserDto.isActive : true,
      role: 'executive' as any,
    });

    const savedUser = await this.userRepository.save(user);

    if (createUserDto.employeeId) {
      const employee = await this.employeeRepository.findOne({
        where: { id: createUserDto.employeeId },
      });

      if (employee) {
        employee.userId = savedUser.id;
        await this.employeeRepository.save(employee);
      }
    }

    if (createUserDto.roleId) {
      const role = await this.companyRoleRepository.findOne({
        where: { id: createUserDto.roleId, companyId },
      });

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      const roleAssignment = this.userRoleAssignmentRepository.create({
        userId: savedUser.id,
        companyRoleId: createUserDto.roleId,
      });

      await this.userRoleAssignmentRepository.save(roleAssignment);
    }

    if (createUserDto.moduleKeys && createUserDto.moduleKeys.length > 0) {
      const moduleExceptions = createUserDto.moduleKeys.map((moduleKey) =>
        this.userModuleExceptionRepository.create({
          userId: savedUser.id,
          moduleKey,
          enabled: true,
        }),
      );

      await this.userModuleExceptionRepository.save(moduleExceptions);
    }

    if (createUserDto.featureKeys && createUserDto.featureKeys.length > 0) {
      const featureExceptions = createUserDto.featureKeys.map((featureKey) =>
        this.userFeatureExceptionRepository.create({
          userId: savedUser.id,
          featureKey,
          enabled: true,
        }),
      );

      await this.userFeatureExceptionRepository.save(featureExceptions);
    }

    await this.auditLogRepository.save({
      scope: AuditScope.COMPANY,
      actorUserId,
      actorCompanyId: companyId,
      action: 'user.create',
      resourceType: 'user',
      resourceId: savedUser.id,
      meta: {
        name: savedUser.name,
        email: savedUser.email,
        roleId: createUserDto.roleId,
      },
    });

    const { password: _, ...userWithoutPassword } = savedUser;
    return {
      ...userWithoutPassword,
      temporaryPassword: !createUserDto.password ? tempPassword : undefined,
    };
  }

  async findAll(companyId: number): Promise<any[]> {
    const users = await this.userRepository.find({
      where: { companyId, isSystemOwner: false },
      order: { createdAt: 'DESC' },
    });

    const userIds = users.map((u) => u.id);
    const roleAssignments = await this.userRoleAssignmentRepository.find({
      where: { userId: In(userIds) },
      relations: ['companyRole'],
    });

    const roleMap = new Map();
    roleAssignments.forEach((ra) => {
      roleMap.set(ra.userId, ra.companyRole);
    });

    return users.map((user) => {
      const { password: _, ...userWithoutPassword } = user;
      return {
        ...userWithoutPassword,
        companyRole: roleMap.get(user.id) || null,
      };
    });
  }

  async findOne(companyId: number, userId: number): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId },
      relations: ['companyRole'],
    });

    const moduleExceptions = await this.userModuleExceptionRepository.find({
      where: { userId },
    });

    const featureExceptions = await this.userFeatureExceptionRepository.find({
      where: { userId },
    });

    const { password: _, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      companyRole: roleAssignment?.companyRole || null,
      moduleExceptions: moduleExceptions.map((me) => ({
        moduleKey: me.moduleKey,
        enabled: me.enabled,
      })),
      featureExceptions: featureExceptions.map((fe) => ({
        featureKey: fe.featureKey,
        enabled: fe.enabled,
      })),
    };
  }

  async update(
    companyId: number,
    userId: number,
    updateUserDto: UpdateUserDto,
    actorUserId: number,
  ): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isSystemOwner) {
      throw new ForbiddenException('Cannot modify system owner user');
    }

    const oldValues = { ...user };

    if (updateUserDto.name) user.name = updateUserDto.name;
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.phone) user.mobile = updateUserDto.phone;
    if (updateUserDto.departmentId !== undefined)
      user.departmentId = updateUserDto.departmentId;
    if (updateUserDto.isActive !== undefined)
      user.isActive = updateUserDto.isActive;

    const savedUser = await this.userRepository.save(user);

    if (updateUserDto.employeeId !== undefined) {
      await this.employeeRepository.update({ userId }, { userId: null as any });

      if (updateUserDto.employeeId) {
        const employee = await this.employeeRepository.findOne({
          where: { id: updateUserDto.employeeId },
        });

        if (employee) {
          employee.userId = savedUser.id;
          await this.employeeRepository.save(employee);
        }
      }
    }

    if (updateUserDto.roleId !== undefined) {
      await this.userRoleAssignmentRepository.delete({ userId });

      if (updateUserDto.roleId) {
        const role = await this.companyRoleRepository.findOne({
          where: { id: updateUserDto.roleId, companyId },
        });

        if (!role) {
          throw new NotFoundException('Role not found');
        }

        const roleAssignment = this.userRoleAssignmentRepository.create({
          userId,
          companyRoleId: updateUserDto.roleId,
        });

        await this.userRoleAssignmentRepository.save(roleAssignment);
      }
    }

    if (updateUserDto.moduleKeys !== undefined) {
      await this.userModuleExceptionRepository.delete({ userId });

      if (updateUserDto.moduleKeys.length > 0) {
        const moduleExceptions = updateUserDto.moduleKeys.map((moduleKey) =>
          this.userModuleExceptionRepository.create({
            userId,
            moduleKey,
            enabled: true,
          }),
        );

        await this.userModuleExceptionRepository.save(moduleExceptions);
      }
    }

    if (updateUserDto.featureKeys !== undefined) {
      await this.userFeatureExceptionRepository.delete({ userId });

      if (updateUserDto.featureKeys.length > 0) {
        const featureExceptions = updateUserDto.featureKeys.map((featureKey) =>
          this.userFeatureExceptionRepository.create({
            userId,
            featureKey,
            enabled: true,
          }),
        );

        await this.userFeatureExceptionRepository.save(featureExceptions);
      }
    }

    await this.auditLogRepository.save({
      scope: AuditScope.COMPANY,
      actorUserId,
      actorCompanyId: companyId,
      action: 'user.update',
      resourceType: 'user',
      resourceId: userId,
      meta: {
        old: oldValues,
        new: savedUser,
        changes: Object.keys(updateUserDto),
      },
    });

    const { password: _, ...userWithoutPassword } = savedUser;
    return userWithoutPassword;
  }

  async deactivate(
    companyId: number,
    userId: number,
    actorUserId: number,
  ): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isSystemOwner || user.isTenantAdmin) {
      throw new ForbiddenException(
        'Cannot deactivate system owner or tenant admin',
      );
    }

    user.isActive = false;
    await this.userRepository.save(user);

    await this.auditLogRepository.save({
      scope: AuditScope.COMPANY,
      actorUserId,
      actorCompanyId: companyId,
      action: 'user.deactivate',
      resourceType: 'user',
      resourceId: userId,
      meta: {
        name: user.name,
        email: user.email,
      },
    });
  }

  async activate(
    companyId: number,
    userId: number,
    actorUserId: number,
  ): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isActive = true;
    await this.userRepository.save(user);

    await this.auditLogRepository.save({
      scope: AuditScope.COMPANY,
      actorUserId,
      actorCompanyId: companyId,
      action: 'user.activate',
      resourceType: 'user',
      resourceId: userId,
      meta: {
        name: user.name,
        email: user.email,
      },
    });
  }

  async resetPassword(
    companyId: number,
    userId: number,
    resetPasswordDto: ResetPasswordDto,
    actorUserId: number,
  ): Promise<void> {
    if (resetPasswordDto.newPassword !== resetPasswordDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10);
    user.password = hashedPassword;
    user.isTemporaryPassword = false;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    await this.userRepository.save(user);

    await this.auditLogRepository.save({
      scope: AuditScope.COMPANY,
      actorUserId,
      actorCompanyId: companyId,
      action: 'user.password_reset',
      resourceType: 'user',
      resourceId: userId,
      meta: {
        name: user.name,
        email: user.email,
      },
    });
  }

  async getEmployeeLookup(companyId: number): Promise<any[]> {
    const employees = await this.employeeRepository.find({
      where: {
        companyId,
        status: In(['permanent', 'contract', 'probation']),
      },
      select: [
        'id',
        'name',
        'email',
        'phone',
        'departmentId',
        'roleId',
        'status',
      ],
      order: { name: 'ASC' },
    });

    return employees.map((emp) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      departmentId: emp.departmentId,
      roleId: emp.roleId,
      status: emp.status,
    }));
  }

  async getRolesLookup(companyId: number): Promise<any[]> {
    return this.companyRoleRepository.find({
      where: { companyId },
      select: ['id', 'name', 'description'],
      order: { name: 'ASC' },
    });
  }

  async getDepartmentsLookup(companyId: number): Promise<any[]> {
    return this.departmentRepository.find({
      where: { companyId },
      select: ['id', 'name'],
      order: { name: 'ASC' },
    });
  }

  async getAvailableModules(
    companyId: number,
    roleId?: number,
  ): Promise<any[]> {
    if (roleId) {
      const role = await this.companyRoleRepository.findOne({
        where: { id: roleId, companyId },
      });

      if (!role) {
        return [];
      }

      const rolePermissions = await this.rolePermissionRepository.find({
        where: { companyRoleId: roleId, allow: true },
        relations: ['module'],
      });

      const modulePermissionsMap = new Map<string, any>();
      rolePermissions.forEach((perm) => {
        if (!modulePermissionsMap.has(perm.moduleKey)) {
          modulePermissionsMap.set(perm.moduleKey, {
            key: perm.moduleKey,
            name: perm.module?.name || perm.moduleKey,
            description: perm.module?.description || '',
            permissions: {
              view: false,
              create: false,
              edit: false,
              delete: false,
            },
          });
        }
        const moduleData = modulePermissionsMap.get(perm.moduleKey);
        if (perm.action === 'view') moduleData.permissions.view = true;
        if (perm.action === 'create') moduleData.permissions.create = true;
        if (perm.action === 'edit') moduleData.permissions.edit = true;
        if (perm.action === 'delete') moduleData.permissions.delete = true;
      });

      if (modulePermissionsMap.size > 0) {
        return Array.from(modulePermissionsMap.values());
      }

      const companyModules = await this.companyModuleRepository.find({
        where: { companyId, enabled: true },
        relations: ['module'],
      });

      return companyModules.map((cm) => ({
        key: cm.moduleKey,
        name: cm.module.name,
        description: cm.module.description,
        permissions: {
          view: true,
          create: true,
          edit: true,
          delete: true,
        },
      }));
    }

    const companyModules = await this.companyModuleRepository.find({
      where: { companyId, enabled: true },
      relations: ['module'],
    });

    return companyModules.map((cm) => ({
      key: cm.moduleKey,
      name: cm.module.name,
      description: cm.module.description,
      permissions: {
        view: true,
        create: true,
        edit: true,
        delete: true,
      },
    }));
  }

  async getAvailableFeatures(
    companyId: number,
    moduleKey?: string,
  ): Promise<any[]> {
    const whereClause: any = { companyId, enabled: true };
    if (moduleKey) {
      whereClause.feature = { moduleKey };
    }

    const companyFeatures = await this.companyFeatureRepository.find({
      where: whereClause,
      relations: ['feature'],
    });

    return companyFeatures.map((cf) => ({
      key: cf.featureKey,
      moduleKey: cf.feature.moduleKey,
      name: cf.feature.name,
      description: cf.feature.description,
    }));
  }

  async getUsersByCompany(companyId: number): Promise<any[]> {
    return this.findAll(companyId);
  }

  async getUserPermissions(userId: number, companyId: number): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId, companyId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const companyModules = await this.companyModuleRepository.find({
      where: { companyId, enabled: true },
      relations: ['module'],
    });

    const enabledCompanyModuleKeys = new Set(
      companyModules.map((cm) => cm.moduleKey),
    );

    if (user.isSystemOwner || user.isTenantAdmin) {
      const modules: any = {};
      enabledCompanyModuleKeys.forEach((moduleKey) => {
        modules[moduleKey] = {
          view: true,
          create: true,
          edit: true,
          delete: true,
        };
      });

      return { modules };
    }

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId },
      relations: ['companyRole'],
    });

    if (!roleAssignment) {
      return { modules: {} };
    }

    const rolePermissions = await this.rolePermissionRepository.find({
      where: { companyRoleId: roleAssignment.companyRoleId, allow: true },
    });

    const moduleExceptions = await this.userModuleExceptionRepository.find({
      where: { userId },
    });

    const permissionsMap = new Map<string, any>();
    rolePermissions.forEach((perm) => {
      if (!permissionsMap.has(perm.moduleKey)) {
        permissionsMap.set(perm.moduleKey, {
          view: false,
          create: false,
          edit: false,
          delete: false,
        });
      }
      const perms = permissionsMap.get(perm.moduleKey);
      if (perm.action === 'view') perms.view = true;
      if (perm.action === 'create') perms.create = true;
      if (perm.action === 'edit') perms.edit = true;
      if (perm.action === 'delete') perms.delete = true;
    });

    const enabledModuleKeys = new Set(
      moduleExceptions.filter((me) => me.enabled).map((me) => me.moduleKey),
    );

    if (enabledModuleKeys.size > 0) {
      const modules: any = {};
      enabledModuleKeys.forEach((moduleKey) => {
        if (!enabledCompanyModuleKeys.has(moduleKey)) {
          return;
        }
        const rolePerms = permissionsMap.get(moduleKey);
        if (rolePerms) {
          modules[moduleKey] = rolePerms;
        } else {
          modules[moduleKey] = {
            view: true,
            create: false,
            edit: false,
            delete: false,
          };
        }
      });
      return { modules };
    }

    const modules: any = {};
    permissionsMap.forEach((perms, moduleKey) => {
      if (enabledCompanyModuleKeys.has(moduleKey)) {
        modules[moduleKey] = perms;
      }
    });

    return { modules };
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    if (newPassword.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long',
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.isTemporaryPassword = false;

    await this.userRepository.save(user);

    await this.auditLogRepository.save({
      scope: user.isSystemOwner ? AuditScope.SYSTEM : AuditScope.COMPANY,
      actorUserId: userId,
      actorCompanyId: user.companyId,
      action: 'user.password_change',
      resourceType: 'user',
      resourceId: userId,
      meta: {
        name: user.name,
        email: user.email,
      },
    });

    return { message: 'Password changed successfully' };
  }
}
