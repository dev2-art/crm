import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Company, CompanyStatus } from '../../database/entities/company.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { Module } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { AuditLog, AuditScope } from '../../database/entities/audit-log.entity';
import { RoleTemplate } from '../../database/entities/role-template.entity';
import { TemplatePermission } from '../../database/entities/template-permission.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ToggleModuleDto } from './dto/toggle-module.dto';
import { ToggleFeatureDto } from './dto/toggle-feature.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyModule)
    private readonly companyModuleRepository: Repository<CompanyModule>,
    @InjectRepository(CompanyFeature)
    private readonly companyFeatureRepository: Repository<CompanyFeature>,
    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
    @InjectRepository(Feature)
    private readonly featureRepository: Repository<Feature>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CompanyRole)
    private readonly companyRoleRepository: Repository<CompanyRole>,
    @InjectRepository(UserRoleAssignment)
    private readonly userRoleAssignmentRepository: Repository<UserRoleAssignment>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
    @InjectRepository(RoleTemplate)
    private readonly roleTemplateRepository: Repository<RoleTemplate>,
    @InjectRepository(TemplatePermission)
    private readonly templatePermissionRepository: Repository<TemplatePermission>,
    @InjectRepository(RolePermissionNew)
    private readonly rolePermissionNewRepository: Repository<RolePermissionNew>,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    createCompanyDto: CreateCompanyDto,
    actorUserId: number,
  ): Promise<Company> {
    const existingCompany = await this.companyRepository.findOne({
      where: { slug: createCompanyDto.slug },
    });

    if (existingCompany) {
      throw new ConflictException(
        `Company with slug '${createCompanyDto.slug}' already exists`,
      );
    }

    const existingUser = await this.userRepository.findOne({
      where: { email: createCompanyDto.primaryEmail },
    });

    if (existingUser) {
      throw new ConflictException(
        `User with email '${createCompanyDto.primaryEmail}' already exists`,
      );
    }

    const roleTemplates = await this.roleTemplateRepository.find();
    const templatePermissionsMap = new Map();
    for (const template of roleTemplates) {
      const permissions = await this.templatePermissionRepository.find({
        where: { templateId: template.id },
      });
      templatePermissionsMap.set(template.id, permissions);
    }

    return await this.dataSource.transaction(async (manager) => {
      const company = manager.create(Company, {
        ...createCompanyDto,
        status: createCompanyDto.status || CompanyStatus.ACTIVE,
        entitlementsVersion: 1,
      });

      const savedCompany = await manager.save(Company, company);

      const allModules = await manager.find(Module);
      const allFeatures = await manager.find(Feature);

      const companyModules = allModules.map((module) =>
        manager.create(CompanyModule, {
          companyId: savedCompany.id,
          moduleKey: module.key,
          enabled: false, // Super Admin must explicitly enable modules
        }),
      );

      const companyFeatures = allFeatures.map((feature) =>
        manager.create(CompanyFeature, {
          companyId: savedCompany.id,
          featureKey: feature.key,
          enabled: false, // Super Admin must explicitly enable features
        }),
      );

      await manager.save(CompanyModule, companyModules);
      await manager.save(CompanyFeature, companyFeatures);

      const companyAdminRole = await this.seedDefaultRolesForCompany(
        manager,
        savedCompany.id,
        roleTemplates,
        templatePermissionsMap,
      );

      const tenantAdminCredentials = await this.createTenantAdmin(
        manager,
        savedCompany,
        companyAdminRole.id,
      );

      await manager.save(AuditLog, {
        scope: AuditScope.SYSTEM,
        actorUserId,
        action: 'company.create',
        resourceType: 'company',
        resourceId: savedCompany.id,
        meta: {
          name: savedCompany.name,
          slug: savedCompany.slug,
          status: savedCompany.status,
          tenantAdminEmail: tenantAdminCredentials.email,
        },
      });

      return {
        ...savedCompany,
        tenantAdminCredentials,
      } as any;
    });
  }

  private async seedDefaultRolesForCompany(
    manager: any,
    companyId: number,
    roleTemplates: RoleTemplate[],
    templatePermissionsMap: Map<number, TemplatePermission[]>,
  ): Promise<CompanyRole> {
    console.log(
      '[DEBUG] seedDefaultRolesForCompany called with',
      roleTemplates.length,
      'templates',
    );
    let companyAdminRole: CompanyRole | null = null;

    for (const template of roleTemplates) {
      console.log('[DEBUG] Processing template:', template.name);
      const companyRole = manager.create(CompanyRole, {
        companyId,
        name: template.name,
        description: template.description,
        isSystemDefault: template.isSystemDefault,
      });

      const savedRole = await manager.save(CompanyRole, companyRole);

      if (template.name === 'Company Administrator') {
        console.log('[DEBUG] Found Company Administrator role!');
        companyAdminRole = savedRole;
      }

      const templatePermissions = templatePermissionsMap.get(template.id) || [];

      for (const templatePerm of templatePermissions) {
        const rolePermission = manager.create(RolePermissionNew, {
          companyRoleId: savedRole.id,
          moduleKey: templatePerm.moduleKey,
          action: templatePerm.action,
          allow: templatePerm.allow,
        });

        await manager.save(RolePermissionNew, rolePermission);
      }
    }

    if (!companyAdminRole) {
      throw new BadRequestException(
        'Company Administrator role template not found in system',
      );
    }

    return companyAdminRole;
  }

  private async createTenantAdmin(
    manager: any,
    company: Company,
    companyAdminRoleId: number,
  ): Promise<{ email: string; password: string; name: string }> {
    const tempPassword = crypto.randomBytes(12).toString('base64').slice(0, 16);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const tenantAdmin = manager.create(User, {
      companyId: company.id,
      name: company.primaryContactName || 'Tenant Administrator',
      email: company.primaryEmail,
      password: hashedPassword,
      isSystemOwner: false,
      isTenantAdmin: true,
      isTemporaryPassword: true,
      isActive: true,
      role: 'admin' as any,
    });

    const savedUser = await manager.save(User, tenantAdmin);

    const roleAssignment = manager.create(UserRoleAssignment, {
      userId: savedUser.id,
      companyRoleId: companyAdminRoleId,
    });

    await manager.save(UserRoleAssignment, roleAssignment);

    company.tenantAdmin = savedUser;
    await manager.save(Company, company);

    return {
      email: savedUser.email,
      password: tempPassword,
      name: savedUser.name,
    };
  }

  async findAll(): Promise<Company[]> {
    return this.companyRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Company> {
    const company = await this.companyRepository.findOne({ where: { id } });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    return company;
  }

  async update(
    id: number,
    updateCompanyDto: UpdateCompanyDto,
    actorUserId: number,
  ): Promise<Company> {
    const company = await this.findOne(id);

    if (updateCompanyDto.slug && updateCompanyDto.slug !== company.slug) {
      const existingCompany = await this.companyRepository.findOne({
        where: { slug: updateCompanyDto.slug },
      });

      if (existingCompany) {
        throw new ConflictException(
          `Company with slug '${updateCompanyDto.slug}' already exists`,
        );
      }
    }

    const oldValues = { ...company };
    Object.assign(company, updateCompanyDto);

    const savedCompany = await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      action: 'company.update',
      resourceType: 'company',
      resourceId: savedCompany.id,
      meta: {
        old: oldValues,
        new: savedCompany,
        changes: Object.keys(updateCompanyDto),
      },
    });

    return savedCompany;
  }

  async suspend(id: number, actorUserId: number): Promise<Company> {
    const company = await this.findOne(id);

    if (company.slug === 'default') {
      throw new BadRequestException('Cannot suspend the default company');
    }

    company.status = CompanyStatus.SUSPENDED;
    const savedCompany = await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      action: 'company.suspend',
      resourceType: 'company',
      resourceId: savedCompany.id,
      meta: {
        name: savedCompany.name,
        slug: savedCompany.slug,
      },
    });

    return savedCompany;
  }

  async activate(id: number, actorUserId: number): Promise<Company> {
    const company = await this.findOne(id);

    company.status = CompanyStatus.ACTIVE;
    const savedCompany = await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      action: 'company.activate',
      resourceType: 'company',
      resourceId: savedCompany.id,
      meta: {
        name: savedCompany.name,
        slug: savedCompany.slug,
      },
    });

    return savedCompany;
  }

  async remove(id: number, actorUserId: number): Promise<void> {
    const company = await this.findOne(id);

    if (company.slug === 'default') {
      throw new BadRequestException('Cannot delete the default company');
    }

    company.status = CompanyStatus.DELETED;
    await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      action: 'company.delete',
      resourceType: 'company',
      resourceId: company.id,
      meta: {
        name: company.name,
        slug: company.slug,
      },
    });
  }

  async getModules(companyId: number): Promise<any[]> {
    await this.findOne(companyId);

    const companyModules = await this.companyModuleRepository.find({
      where: { companyId },
      relations: ['module'],
      order: { module: { category: 'ASC', displayOrder: 'ASC' } },
    });

    return companyModules.map((cm) => ({
      key: cm.moduleKey,
      name: cm.module.name,
      description: cm.module.description,
      category: cm.module.category,
      enabled: cm.enabled,
      displayOrder: cm.module.displayOrder,
    }));
  }

  async getFeatures(companyId: number, moduleKey?: string): Promise<any[]> {
    await this.findOne(companyId);

    const whereClause: any = { companyId };
    if (moduleKey) {
      whereClause.feature = { moduleKey };
    }

    const companyFeatures = await this.companyFeatureRepository.find({
      where: whereClause,
      relations: ['feature', 'feature.module'],
      order: { feature: { displayOrder: 'ASC' } },
    });

    return companyFeatures.map((cf) => ({
      key: cf.featureKey,
      moduleKey: cf.feature.moduleKey,
      name: cf.feature.name,
      description: cf.feature.description,
      featureType: cf.feature.featureType,
      enabled: cf.enabled,
      displayOrder: cf.feature.displayOrder,
    }));
  }

  async toggleModule(
    companyId: number,
    toggleModuleDto: ToggleModuleDto,
    actorUserId: number,
  ): Promise<void> {
    const company = await this.findOne(companyId);

    let companyModule = await this.companyModuleRepository.findOne({
      where: { companyId, moduleKey: toggleModuleDto.moduleKey },
    });

    if (!companyModule) {
      const module = await this.moduleRepository.findOne({
        where: { key: toggleModuleDto.moduleKey },
      });

      if (!module) {
        throw new NotFoundException(
          `Module '${toggleModuleDto.moduleKey}' not found`,
        );
      }

      companyModule = this.companyModuleRepository.create({
        companyId,
        moduleKey: toggleModuleDto.moduleKey,
        enabled: toggleModuleDto.enabled,
      });
    } else {
      companyModule.enabled = toggleModuleDto.enabled;
    }

    await this.companyModuleRepository.save(companyModule);

    company.entitlementsVersion += 1;
    await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      actorCompanyId: companyId,
      action: 'module.toggle',
      resourceType: 'company_module',
      resourceId: companyModule.id,
      meta: {
        companyId,
        companyName: company.name,
        moduleKey: toggleModuleDto.moduleKey,
        enabled: toggleModuleDto.enabled,
      },
    });
  }

  async toggleFeature(
    companyId: number,
    toggleFeatureDto: ToggleFeatureDto,
    actorUserId: number,
  ): Promise<void> {
    const company = await this.findOne(companyId);

    let companyFeature = await this.companyFeatureRepository.findOne({
      where: { companyId, featureKey: toggleFeatureDto.featureKey },
    });

    if (!companyFeature) {
      const feature = await this.featureRepository.findOne({
        where: { key: toggleFeatureDto.featureKey },
      });

      if (!feature) {
        throw new NotFoundException(
          `Feature '${toggleFeatureDto.featureKey}' not found`,
        );
      }

      companyFeature = this.companyFeatureRepository.create({
        companyId,
        featureKey: toggleFeatureDto.featureKey,
        enabled: toggleFeatureDto.enabled,
      });
    } else {
      companyFeature.enabled = toggleFeatureDto.enabled;
    }

    await this.companyFeatureRepository.save(companyFeature);

    company.entitlementsVersion += 1;
    await this.companyRepository.save(company);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId,
      actorCompanyId: companyId,
      action: 'feature.toggle',
      resourceType: 'company_feature',
      resourceId: companyFeature.id,
      meta: {
        companyId,
        companyName: company.name,
        featureKey: toggleFeatureDto.featureKey,
        enabled: toggleFeatureDto.enabled,
      },
    });
  }

  async getEntitlementsMatrix(companyId: number): Promise<any> {
    await this.findOne(companyId);

    const modules = await this.getModules(companyId);
    const features = await this.getFeatures(companyId);

    const featuresByModule = features.reduce((acc, feature) => {
      if (!acc[feature.moduleKey]) {
        acc[feature.moduleKey] = [];
      }
      acc[feature.moduleKey].push(feature);
      return acc;
    }, {});

    const categoryLabels = {
      crm: 'CRM Modules',
      enhanced: 'Enhanced Business Modules',
      ai: 'AI-Enhanced & Predictive Modules',
    };

    const groupedByCategory: Record<string, any> = {
      crm: { category: 'crm', categoryLabel: categoryLabels.crm, modules: [] },
      enhanced: { category: 'enhanced', categoryLabel: categoryLabels.enhanced, modules: [] },
      ai: { category: 'ai', categoryLabel: categoryLabels.ai, modules: [] },
    };

    modules.forEach((module) => {
      const moduleWithFeatures = {
        ...module,
        features: featuresByModule[module.key] || [],
      };
      groupedByCategory[module.category].modules.push(moduleWithFeatures);
    });

    return {
      modules: modules.map((module) => ({
        ...module,
        features: featuresByModule[module.key] || [],
      })),
      groups: Object.values(groupedByCategory).filter((g: any) => g.modules.length > 0),
    };
  }

  async getRoles(companyId: number): Promise<CompanyRole[]> {
    await this.findOne(companyId);

    const roles = await this.companyRoleRepository.find({
      where: { companyId },
      order: { name: 'ASC' },
    });

    return roles;
  }

  async getTenantAdmin(
    companyId: number,
    user: any,
  ): Promise<{
    id?: number;
    email?: string;
    name?: string;
    passwordAvailable: boolean;
  }> {
    if (!user.isSystemOwner && user.companyId !== companyId) {
      throw new ForbiddenException('Cannot access other company tenant admin');
    }

    const company = await this.companyRepository.findOne({
      where: { id: companyId },
      relations: ['tenantAdmin'],
    });

    if (!company) {
      throw new NotFoundException(`Company ${companyId} not found`);
    }

    return {
      id: company.tenantAdmin?.id,
      email: company.tenantAdmin?.email,
      name: company.tenantAdmin?.name,
      passwordAvailable: !!company.tenantAdmin?.password,
    };
  }

  async resetTenantAdminPassword(
    companyId: number,
    user: any,
  ): Promise<{
    id: number;
    email: string;
    name: string;
    password: string;
    passwordAvailable: boolean;
  }> {
    if (!user.isSystemOwner && user.companyId !== companyId) {
      throw new ForbiddenException(
        'Cannot reset other company tenant admin password',
      );
    }

    const company = await this.companyRepository.findOne({
      where: { id: companyId },
      relations: ['tenantAdmin'],
    });

    if (!company) {
      throw new NotFoundException(`Company ${companyId} not found`);
    }

    if (!company.tenantAdmin) {
      throw new NotFoundException(
        `Tenant admin not found for company ${companyId}`,
      );
    }

    const tempPassword = this.generateTemporaryPassword();

    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    company.tenantAdmin.password = hashedPassword;
    company.tenantAdmin.isTemporaryPassword = true;
    await this.userRepository.save(company.tenantAdmin);

    await this.auditLogRepository.save({
      scope: AuditScope.SYSTEM,
      actorUserId: user.id,
      action: 'tenant_admin.password_reset',
      resourceType: 'user',
      resourceId: company.tenantAdmin.id,
      meta: {
        companyId,
        tenantAdminEmail: company.tenantAdmin.email,
      },
    });

    return {
      id: company.tenantAdmin.id,
      email: company.tenantAdmin.email,
      name: company.tenantAdmin.name,
      password: tempPassword,
      passwordAvailable: true,
    };
  }

  private generateTemporaryPassword(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
