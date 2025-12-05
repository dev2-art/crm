import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { RoleFeaturePermission } from '../../database/entities/role-feature-permission.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { UpdateRolePermissionsDto } from './dto/update-role-permissions.dto';

@Injectable()
export class CompanyRolesService {
  constructor(
    @InjectRepository(CompanyRole)
    private readonly companyRoleRepository: Repository<CompanyRole>,
    @InjectRepository(RolePermissionNew)
    private readonly rolePermissionNewRepository: Repository<RolePermissionNew>,
    @InjectRepository(CompanyModule)
    private readonly companyModuleRepository: Repository<CompanyModule>,
    @InjectRepository(CompanyFeature)
    private readonly companyFeatureRepository: Repository<CompanyFeature>,
    @InjectRepository(RoleFeaturePermission)
    private readonly roleFeaturePermissionRepository: Repository<RoleFeaturePermission>,
    @InjectRepository(ModuleEntity)
    private readonly moduleRepository: Repository<ModuleEntity>,
    @InjectRepository(Feature)
    private readonly featureRepository: Repository<Feature>,
    private readonly dataSource: DataSource,
  ) {}

  async listRoles(companyId: number): Promise<CompanyRole[]> {
    return this.companyRoleRepository.find({
      where: { companyId },
      relations: ['department'],
      order: { name: 'ASC' },
    });
  }

  async getRole(roleId: number, userCompanyId: number): Promise<CompanyRole> {
    const role = await this.companyRoleRepository.findOne({
      where: { id: roleId },
      relations: ['department'],
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    // Ensure user can only access roles from their own company
    if (role.companyId !== userCompanyId) {
      throw new ForbiddenException(
        'You can only access roles from your own company',
      );
    }

    return role;
  }

  async getRolePermissions(roleId: number, userCompanyId: number) {
    const role = await this.getRole(roleId, userCompanyId);

    // Get all permissions for this role
    const permissions = await this.rolePermissionNewRepository.find({
      where: { companyRoleId: roleId },
    });

    // Get company's enabled modules
    const companyModules = await this.companyModuleRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });

    const enabledModuleKeys = companyModules.map((cm) => cm.moduleKey);

    // Group permissions by module
    const permissionsByModule: Record<
      string,
      { view: boolean; create: boolean; edit: boolean; delete: boolean }
    > = {};

    permissions.forEach((perm) => {
      if (!permissionsByModule[perm.moduleKey]) {
        permissionsByModule[perm.moduleKey] = {
          view: false,
          create: false,
          edit: false,
          delete: false,
        };
      }
      permissionsByModule[perm.moduleKey][perm.action] = true;
    });

    return {
      role: {
        id: role.id,
        name: role.name,
        description: role.description,
        isLocked: role.isLocked,
      },
      permissions: permissionsByModule,
      enabledModules: enabledModuleKeys,
    };
  }

  async updateRolePermissions(
    roleId: number,
    userCompanyId: number,
    updateDto: UpdateRolePermissionsDto,
    actorUserId: number,
  ) {
    const role = await this.getRole(roleId, userCompanyId);

    // Check if role is locked (system roles cannot be modified)
    if (role.isLocked) {
      throw new ForbiddenException(
        'Cannot modify permissions for locked system roles',
      );
    }

    // Get company's enabled modules to validate permissions
    const companyModules = await this.companyModuleRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });

    const enabledModuleKeys = companyModules.map((cm) => cm.moduleKey);

    // Validate that all permissions are for enabled modules
    const invalidModules = updateDto.permissions.filter(
      (p) => !enabledModuleKeys.includes(p.moduleKey),
    );

    if (invalidModules.length > 0) {
      throw new ForbiddenException(
        `Cannot grant permissions for modules not enabled for your company: ${invalidModules.map((m) => m.moduleKey).join(', ')}`,
      );
    }

    // Delete existing permissions for this role
    await this.rolePermissionNewRepository.delete({ companyRoleId: roleId });

    // Insert new permissions
    const newPermissions = updateDto.permissions.map((perm) =>
      this.rolePermissionNewRepository.create({
        companyRoleId: roleId,
        moduleKey: perm.moduleKey,
        action: perm.action as 'view' | 'create' | 'edit' | 'delete',
      }),
    );

    await this.rolePermissionNewRepository.save(newPermissions);

    // Update role's permissions version
    role.permissionsVersion += 1;
    await this.companyRoleRepository.save(role);

    return {
      success: true,
      message: `Permissions updated successfully for role: ${role.name}`,
      permissionsVersion: role.permissionsVersion,
    };
  }

  async getRoleFeaturePermissions(roleId: number, userCompanyId: number) {
    const role = await this.getRole(roleId, userCompanyId);

    // Get company's enabled modules
    const companyModules = await this.companyModuleRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });
    const enabledModuleKeys = new Set(companyModules.map((cm) => cm.moduleKey));

    // Get all modules with their features (filter by company-enabled modules)
    const modules = await this.moduleRepository.find({
      order: { category: 'ASC', displayOrder: 'ASC' },
    });

    // Get all features
    const features = await this.featureRepository.find({
      order: { displayOrder: 'ASC' },
    });

    // Get company's enabled features
    const companyFeatures = await this.companyFeatureRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });
    const enabledFeatureKeys = new Set(companyFeatures.map((cf) => cf.featureKey));

    const roleFeaturePerms = await this.roleFeaturePermissionRepository.find({
      where: { companyRoleId: roleId, allow: true },
    });
    const selectedFeatureKeys = new Set(roleFeaturePerms.map((rfp) => rfp.featureKey));

    const modulePermissions = await this.rolePermissionNewRepository.find({
      where: { companyRoleId: roleId },
    });
    const moduleActions: Record<string, { view: boolean; create: boolean; edit: boolean; delete: boolean }> = {};
    modulePermissions.forEach((perm) => {
      if (!moduleActions[perm.moduleKey]) {
        moduleActions[perm.moduleKey] = { view: false, create: false, edit: false, delete: false };
      }
      moduleActions[perm.moduleKey][perm.action] = perm.allow;
    });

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
      // Only show modules that are enabled for this company
      if (!enabledModuleKeys.has(module.key)) {
        return;
      }

      const moduleFeatures = features
        .filter((f) => f.moduleKey === module.key)
        .map((f) => ({
          key: f.key,
          name: f.name,
          description: f.description,
          companyEnabled: enabledFeatureKeys.has(f.key),
          selected: selectedFeatureKeys.has(f.key),
        }))
        .filter((f) => f.companyEnabled); // Only show features enabled for this company

      const selectedCount = moduleFeatures.filter((f) => f.selected).length;
      const totalCount = moduleFeatures.length;

      groupedByCategory[module.category].modules.push({
        key: module.key,
        name: module.name,
        description: module.description,
        counts: { selected: selectedCount, total: totalCount },
        features: moduleFeatures,
      });
    });

    const groups = Object.values(groupedByCategory).filter((g: any) => g.modules.length > 0);

    return {
      role: {
        id: role.id,
        name: role.name,
        description: role.description,
        isLocked: role.isLocked,
      },
      groups,
      moduleActions,
    };
  }

  async updateRoleFeaturePermissions(
    roleId: number,
    userCompanyId: number,
    selectedFeatureKeys: string[],
    actorUserId: number,
  ) {
    const role = await this.getRole(roleId, userCompanyId);

    // Check if role is locked
    if (role.isLocked) {
      throw new ForbiddenException('Cannot modify permissions for locked system roles');
    }

    // Validate that all features are enabled for the company
    const companyFeatures = await this.companyFeatureRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });
    const enabledFeatureKeys = new Set(companyFeatures.map((cf) => cf.featureKey));

    const invalidFeatures = selectedFeatureKeys.filter((fk) => !enabledFeatureKeys.has(fk));
    if (invalidFeatures.length > 0) {
      throw new ForbiddenException(
        `Cannot grant permissions for features not enabled for your company: ${invalidFeatures.join(', ')}`,
      );
    }

    // Validate that features belong to modules enabled for the company
    const companyModules = await this.companyModuleRepository.find({
      where: { companyId: userCompanyId, enabled: true },
    });
    const enabledModuleKeys = new Set(companyModules.map((cm) => cm.moduleKey));

    const features = await this.featureRepository.find({
      where: { key: In(selectedFeatureKeys) },
    });
    const invalidModuleFeatures = features.filter((f) => !enabledModuleKeys.has(f.moduleKey));
    if (invalidModuleFeatures.length > 0) {
      throw new ForbiddenException(
        `Cannot grant permissions for features from disabled modules: ${invalidModuleFeatures.map((f) => f.key).join(', ')}`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      // Delete existing feature permissions for this role
      await manager.delete(RoleFeaturePermission, { companyRoleId: roleId });

      // Insert new feature permissions
      if (selectedFeatureKeys.length > 0) {
        const newPermissions = selectedFeatureKeys.map((featureKey) =>
          manager.create(RoleFeaturePermission, {
            companyRoleId: roleId,
            featureKey,
            allow: true,
          }),
        );
        await manager.save(RoleFeaturePermission, newPermissions);
      }

      const features = await manager.find(Feature, {
        where: { key: In(selectedFeatureKeys) },
      });
      const modulesWithFeatures = new Set(features.map((f) => f.moduleKey));

      // Get all modules to update view permissions
      const allModules = await manager.find(ModuleEntity);

      // Delete existing module view permissions
      await manager.delete(RolePermissionNew, {
        companyRoleId: roleId,
        action: 'view',
      });

      // Insert module view permissions for modules with selected features
      const moduleViewPermissions = allModules
        .filter((m) => modulesWithFeatures.has(m.key))
        .map((m) =>
          manager.create(RolePermissionNew, {
            companyRoleId: roleId,
            moduleKey: m.key,
            action: 'view',
            allow: true,
          }),
        );

      if (moduleViewPermissions.length > 0) {
        await manager.save(RolePermissionNew, moduleViewPermissions);
      }

      // Update role's permissions version
      role.permissionsVersion += 1;
      await manager.save(CompanyRole, role);
    });

    return {
      success: true,
      message: `Feature permissions updated successfully for role: ${role.name}`,
      permissionsVersion: role.permissionsVersion,
    };
  }
}
