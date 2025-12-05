import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { Company } from '../../database/entities/company.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';

interface CompanyEntitlements {
  modules: Set<string>;
  features: Set<string>;
  version: number;
}

interface UserPermissions {
  permissions: Record<string, Set<string>>;
  version: number;
}

@Injectable()
export class EntitlementsService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyModule)
    private readonly companyModuleRepository: Repository<CompanyModule>,
    @InjectRepository(CompanyFeature)
    private readonly companyFeatureRepository: Repository<CompanyFeature>,
    @InjectRepository(UserRoleAssignment)
    private readonly userRoleAssignmentRepository: Repository<UserRoleAssignment>,
    @InjectRepository(RolePermissionNew)
    private readonly rolePermissionRepository: Repository<RolePermissionNew>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  /**
   * Get company entitlements (modules and features) with Redis caching
   */
  async getCompanyEntitlements(
    companyId: number,
  ): Promise<CompanyEntitlements> {
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new Error(`Company ${companyId} not found`);
    }

    const cacheKey = `entitlement:company:${companyId}:${company.entitlementsVersion}`;

    const cached = await this.cacheManager.get<CompanyEntitlements>(cacheKey);
    if (cached) {
      return cached;
    }

    const enabledModules = await this.companyModuleRepository.find({
      where: { companyId, enabled: true },
    });

    const enabledFeatures = await this.companyFeatureRepository.find({
      where: { companyId, enabled: true },
    });

    const entitlements: CompanyEntitlements = {
      modules: new Set(enabledModules.map((m) => m.moduleKey)),
      features: new Set(enabledFeatures.map((f) => f.featureKey)),
      version: company.entitlementsVersion,
    };

    await this.cacheManager.set(cacheKey, entitlements, 3600000);

    return entitlements;
  }

  /**
   * Get user permissions with Redis caching
   */
  async getUserPermissions(userId: number): Promise<UserPermissions> {
    const roleAssignments = await this.userRoleAssignmentRepository.find({
      where: { userId },
      relations: ['companyRole'],
    });

    if (roleAssignments.length === 0) {
      return {
        permissions: {},
        version: 0,
      };
    }

    const maxVersion = Math.max(
      ...roleAssignments.map((ra) => ra.companyRole.permissionsVersion),
    );

    const cacheKey = `entitlement:role:${userId}:${maxVersion}`;

    const cached = await this.cacheManager.get<UserPermissions>(cacheKey);
    if (cached) {
      return cached;
    }

    const roleIds = roleAssignments.map((ra) => ra.companyRoleId);
    const permissions = await this.rolePermissionRepository.find({
      where: { companyRoleId: roleIds as any },
    });

    const permissionsByModule: Record<string, Set<string>> = {};

    for (const perm of permissions) {
      if (perm.allow) {
        if (!permissionsByModule[perm.moduleKey]) {
          permissionsByModule[perm.moduleKey] = new Set();
        }
        permissionsByModule[perm.moduleKey].add(perm.action);
      }
    }

    const userPermissions: UserPermissions = {
      permissions: permissionsByModule,
      version: maxVersion,
    };

    await this.cacheManager.set(cacheKey, userPermissions, 3600000);

    return userPermissions;
  }

  /**
   * Check if company has access to a module
   */
  async hasModuleAccess(
    companyId: number,
    moduleKey: string,
  ): Promise<boolean> {
    const entitlements = await this.getCompanyEntitlements(companyId);
    return entitlements.modules.has(moduleKey);
  }

  /**
   * Check if company has access to a feature
   */
  async hasFeatureAccess(
    companyId: number,
    featureKey: string,
  ): Promise<boolean> {
    const entitlements = await this.getCompanyEntitlements(companyId);
    return entitlements.features.has(featureKey);
  }

  /**
   * Check if user has permission for a specific action on a module
   */
  async hasPermission(
    userId: number,
    moduleKey: string,
    action: string,
  ): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    const modulePermissions = userPermissions.permissions[moduleKey];

    if (!modulePermissions) {
      return false;
    }

    return modulePermissions.has(action);
  }

  /**
   * Invalidate company entitlements cache
   * Note: With cache-manager v6, we use versioning in cache keys instead of manual invalidation
   * The version is incremented in the companies table, so old cache keys naturally expire
   */
  async invalidateCompanyCache(companyId: number): Promise<void> {}

  /**
   * Invalidate user permissions cache
   * Note: With cache-manager v6, we use versioning in cache keys instead of manual invalidation
   * The version is incremented in the company_roles table, so old cache keys naturally expire
   */
  async invalidateUserCache(userId: number): Promise<void> {}

  /**
   * Get all enabled modules for a company
   */
  async getEnabledModules(companyId: number): Promise<string[]> {
    const entitlements = await this.getCompanyEntitlements(companyId);
    return Array.from(entitlements.modules);
  }

  /**
   * Get all enabled features for a company
   */
  async getEnabledFeatures(companyId: number): Promise<string[]> {
    const entitlements = await this.getCompanyEntitlements(companyId);
    return Array.from(entitlements.features);
  }

  /**
   * Get user's permissions summary
   */
  async getUserPermissionsSummary(
    userId: number,
  ): Promise<Record<string, string[]>> {
    const userPermissions = await this.getUserPermissions(userId);
    const summary: Record<string, string[]> = {};

    for (const [moduleKey, actions] of Object.entries(
      userPermissions.permissions,
    )) {
      summary[moduleKey] = Array.from(actions);
    }

    return summary;
  }
}
