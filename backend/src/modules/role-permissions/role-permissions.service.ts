import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermission } from './entities/role-permission.entity';
import { RolePermissionAuditLog } from './entities/role-permission-audit-log.entity';
import { RolePermissionVersion } from './entities/role-permission-version.entity';
import { UpdateRolePermissionsDto } from './dto/update-role-permissions.dto';
import { GetAuditLogsDto } from './dto/get-audit-logs.dto';

const defaultPermissions = {
  admin: {
    modules: {
      leads: { view: true, create: true, edit: true, delete: true },
      quotes: { view: true, create: true, edit: true, delete: true },
      vendors: { view: true, create: true, edit: true, delete: true },
      activities: { view: true, create: true, edit: true, delete: true },
      team: { view: true, create: true, edit: true, delete: true },
      marketing: { view: true, create: true, edit: true, delete: true },
      hr: { view: true, create: true, edit: true, delete: true },
      operations: { view: true, create: true, edit: true, delete: true },
      customer: { view: true, create: true, edit: true, delete: true },
      finance: { view: true, create: true, edit: true, delete: true },
      analytics: { view: true, create: true, edit: true, delete: true },
      documents: { view: true, create: true, edit: true, delete: true },
      communication: { view: true, create: true, edit: true, delete: true },
      system: { view: true, create: true, edit: true, delete: true },
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes', 'revenue'],
      smartActivities: true,
      aiInsights: true,
      charts: ['revenue', 'conversion', 'journey'],
    },
  },
  manager: {
    modules: {
      leads: { view: true, create: true, edit: true, delete: true },
      quotes: { view: true, create: true, edit: true, delete: true },
      vendors: { view: true, create: true, edit: true, delete: false },
      activities: { view: true, create: true, edit: true, delete: false },
      team: { view: true, create: false, edit: false, delete: false },
      marketing: { view: true, create: true, edit: true, delete: false },
      hr: { view: false, create: false, edit: false, delete: false },
      operations: { view: true, create: false, edit: false, delete: false },
      customer: { view: true, create: true, edit: true, delete: true },
      finance: { view: true, create: false, edit: false, delete: false },
      analytics: { view: true, create: false, edit: false, delete: false },
      documents: { view: true, create: true, edit: true, delete: false },
      communication: { view: true, create: true, edit: true, delete: false },
      system: { view: false, create: false, edit: false, delete: false },
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes', 'revenue'],
      smartActivities: true,
      aiInsights: true,
      charts: ['revenue', 'conversion', 'journey'],
    },
  },
  executive: {
    modules: {
      leads: { view: true, create: true, edit: true, delete: false },
      quotes: { view: true, create: true, edit: true, delete: false },
      vendors: { view: true, create: false, edit: false, delete: false },
      activities: { view: true, create: false, edit: false, delete: false },
      team: { view: false, create: false, edit: false, delete: false },
      marketing: { view: true, create: false, edit: false, delete: false },
      hr: { view: false, create: false, edit: false, delete: false },
      operations: { view: false, create: false, edit: false, delete: false },
      customer: { view: true, create: true, edit: true, delete: false },
      finance: { view: false, create: false, edit: false, delete: false },
      analytics: { view: true, create: false, edit: false, delete: false },
      documents: { view: true, create: false, edit: false, delete: false },
      communication: { view: true, create: true, edit: true, delete: false },
      system: { view: false, create: false, edit: false, delete: false },
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes'],
      smartActivities: true,
      aiInsights: true,
      charts: ['conversion', 'journey'],
    },
  },
  seller: {
    modules: {
      leads: { view: true, create: true, edit: true, delete: true },
      quotes: { view: true, create: true, edit: true, delete: true },
      vendors: { view: true, create: false, edit: false, delete: false },
      activities: { view: true, create: false, edit: false, delete: false },
      team: { view: false, create: false, edit: false, delete: false },
      marketing: { view: false, create: false, edit: false, delete: false },
      hr: { view: false, create: false, edit: false, delete: false },
      operations: { view: false, create: false, edit: false, delete: false },
      customer: { view: true, create: true, edit: true, delete: false },
      finance: { view: false, create: false, edit: false, delete: false },
      analytics: { view: true, create: false, edit: false, delete: false },
      documents: { view: true, create: false, edit: false, delete: false },
      communication: { view: true, create: true, edit: true, delete: false },
      system: { view: false, create: false, edit: false, delete: false },
    },
    dashboard: {
      kpis: ['leads', 'conversion', 'quotes'],
      smartActivities: true,
      aiInsights: true,
      charts: ['conversion'],
    },
  },
  telecaller: {
    modules: {
      leads: { view: true, create: true, edit: true, delete: true },
      quotes: { view: true, create: true, edit: true, delete: false },
      vendors: { view: false, create: false, edit: false, delete: false },
      activities: { view: false, create: false, edit: false, delete: false },
      team: { view: false, create: false, edit: false, delete: false },
      marketing: { view: false, create: false, edit: false, delete: false },
      hr: { view: false, create: false, edit: false, delete: false },
      operations: { view: false, create: false, edit: false, delete: false },
      customer: { view: true, create: false, edit: false, delete: false },
      finance: { view: false, create: false, edit: false, delete: false },
      analytics: { view: false, create: false, edit: false, delete: false },
      documents: { view: false, create: false, edit: false, delete: false },
      communication: { view: true, create: false, edit: false, delete: false },
      system: { view: false, create: false, edit: false, delete: false },
    },
    dashboard: {
      kpis: ['leads', 'conversion'],
      smartActivities: true,
      aiInsights: true,
      charts: [],
    },
  },
};

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectRepository(RolePermission)
    private rolePermissionRepository: Repository<RolePermission>,
    @InjectRepository(RolePermissionAuditLog)
    private auditLogRepository: Repository<RolePermissionAuditLog>,
    @InjectRepository(RolePermissionVersion)
    private versionRepository: Repository<RolePermissionVersion>,
  ) {}

  async onModuleInit() {
    // await this.seedDefaultPermissions();
  }

  private async seedDefaultPermissions() {
    return;
    
    /* Original seeding code commented out:
    const roles = ['admin', 'manager', 'executive', 'seller', 'telecaller'];

    for (const role of roles) {
      const existing = await this.rolePermissionRepository.findOne({
        where: { role },
      });

      if (!existing) {
        const permission = this.rolePermissionRepository.create({
          role,
          modules: defaultPermissions[role].modules,
          dashboard: defaultPermissions[role].dashboard,
        });

        await this.rolePermissionRepository.save(permission);
      }
    }
    */
  }

  async getRolePermissions(role: string) {
    const normalizedRole = role.toLowerCase();

    if (
      !['admin', 'manager', 'executive', 'seller', 'telecaller'].includes(
        normalizedRole,
      )
    ) {
      throw new BadRequestException('Invalid role');
    }

    let permission = await this.rolePermissionRepository.findOne({
      where: { role: normalizedRole },
    });

    if (!permission) {
      permission = this.rolePermissionRepository.create({
        role: normalizedRole,
        modules: defaultPermissions[normalizedRole].modules,
        dashboard: defaultPermissions[normalizedRole].dashboard,
      });

      await this.rolePermissionRepository.save(permission);
    }

    return {
      role: permission.role,
      modules: permission.modules,
      dashboard: permission.dashboard,
      lastUpdated: permission.updatedAt,
    };
  }

  async updateRolePermissions(
    role: string,
    updateDto: UpdateRolePermissionsDto,
    adminEmail: string,
    adminName: string,
  ) {
    const normalizedRole = role.toLowerCase();

    if (
      !['admin', 'manager', 'executive', 'seller', 'telecaller'].includes(
        normalizedRole,
      )
    ) {
      throw new BadRequestException('Invalid role');
    }

    let permission = await this.rolePermissionRepository.findOne({
      where: { role: normalizedRole },
    });

    const previousPermissions = permission
      ? {
          modules: permission.modules,
          dashboard: permission.dashboard,
        }
      : null;

    if (!permission) {
      permission = this.rolePermissionRepository.create({
        role: normalizedRole,
        modules: updateDto.modules,
        dashboard: updateDto.dashboard,
      });
    } else {
      permission.modules = updateDto.modules;
      permission.dashboard = updateDto.dashboard;
    }

    await this.rolePermissionRepository.save(permission);

    await this.createAuditLog(
      normalizedRole,
      'update',
      previousPermissions,
      {
        modules: updateDto.modules,
        dashboard: updateDto.dashboard,
      },
      adminEmail,
      adminName,
    );

    await this.createVersion(
      normalizedRole,
      updateDto.modules,
      updateDto.dashboard,
      adminEmail,
      adminName,
    );

    await this.cleanupOldVersions(normalizedRole);

    return {
      role: permission.role,
      modules: permission.modules,
      dashboard: permission.dashboard,
      lastUpdated: permission.updatedAt,
    };
  }

  async resetRolePermissions(
    role: string,
    adminEmail: string,
    adminName: string,
  ) {
    const normalizedRole = role.toLowerCase();

    if (
      !['admin', 'manager', 'executive', 'seller', 'telecaller'].includes(
        normalizedRole,
      )
    ) {
      throw new BadRequestException('Invalid role');
    }

    let permission = await this.rolePermissionRepository.findOne({
      where: { role: normalizedRole },
    });

    const previousPermissions = permission
      ? {
          modules: permission.modules,
          dashboard: permission.dashboard,
        }
      : null;

    if (!permission) {
      permission = this.rolePermissionRepository.create({
        role: normalizedRole,
        modules: defaultPermissions[normalizedRole].modules,
        dashboard: defaultPermissions[normalizedRole].dashboard,
      });
    } else {
      permission.modules = defaultPermissions[normalizedRole].modules;
      permission.dashboard = defaultPermissions[normalizedRole].dashboard;
    }

    await this.rolePermissionRepository.save(permission);

    await this.createAuditLog(
      normalizedRole,
      'reset',
      previousPermissions,
      {
        modules: defaultPermissions[normalizedRole].modules,
        dashboard: defaultPermissions[normalizedRole].dashboard,
      },
      adminEmail,
      adminName,
    );

    await this.createVersion(
      normalizedRole,
      defaultPermissions[normalizedRole].modules,
      defaultPermissions[normalizedRole].dashboard,
      adminEmail,
      adminName,
    );

    await this.cleanupOldVersions(normalizedRole);

    return {
      role: permission.role,
      modules: permission.modules,
      dashboard: permission.dashboard,
      lastUpdated: permission.updatedAt,
    };
  }

  private async createAuditLog(
    role: string,
    action: string,
    previousPermissions: any,
    newPermissions: any,
    adminEmail: string,
    adminName: string,
  ) {
    const changedModules = this.getChangedModules(
      previousPermissions?.modules,
      newPermissions.modules,
    );
    const summary = this.generateChangeSummary(action, changedModules);

    const auditLog = this.auditLogRepository.create({
      role,
      changedBy: adminEmail,
      changedByName: adminName,
      action,
      previousPermissions,
      newPermissions,
      changedModules,
      summary,
    });

    await this.auditLogRepository.save(auditLog);
  }

  private getChangedModules(previousModules: any, newModules: any): string[] {
    if (!previousModules) return [];

    const changed: string[] = [];
    const moduleNames = Object.keys(newModules);

    for (const moduleName of moduleNames) {
      const prev = previousModules[moduleName];
      const curr = newModules[moduleName];

      if (JSON.stringify(prev) !== JSON.stringify(curr)) {
        changed.push(moduleName);
      }
    }

    return changed;
  }

  private generateChangeSummary(
    action: string,
    changedModules: string[],
  ): string {
    if (action === 'reset') {
      return 'Reset all permissions to default values';
    }

    if (action === 'restore') {
      return 'Restored permissions from previous version';
    }

    if (changedModules.length === 0) {
      return 'No module permissions changed';
    }

    const moduleList = changedModules
      .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
      .join(', ');
    return `Updated permissions for: ${moduleList}`;
  }

  private async createVersion(
    role: string,
    modules: any,
    dashboard: any,
    adminEmail: string,
    adminName: string,
  ) {
    const latestVersion = await this.versionRepository.findOne({
      where: { role },
      order: { versionNumber: 'DESC' },
    });

    const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

    const version = this.versionRepository.create({
      role,
      versionNumber,
      modules,
      dashboard,
      createdBy: adminEmail,
      createdByName: adminName,
    });

    await this.versionRepository.save(version);
  }

  private async cleanupOldVersions(role: string) {
    const versions = await this.versionRepository.find({
      where: { role },
      order: { versionNumber: 'DESC' },
    });

    if (versions.length > 10) {
      const versionsToDelete = versions.slice(10);
      await this.versionRepository.remove(versionsToDelete);
    }
  }

  async getAuditLogs(query: GetAuditLogsDto) {
    const { role, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.auditLogRepository.createQueryBuilder('log');

    if (role) {
      queryBuilder.where('log.role = :role', { role: role.toLowerCase() });
    }

    queryBuilder.orderBy('log.created_at', 'DESC').skip(skip).take(limit);

    const [logs, total] = await queryBuilder.getManyAndCount();

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getVersionHistory(role: string) {
    const normalizedRole = role.toLowerCase();

    if (
      !['admin', 'manager', 'executive', 'seller', 'telecaller'].includes(
        normalizedRole,
      )
    ) {
      throw new BadRequestException('Invalid role');
    }

    const versions = await this.versionRepository.find({
      where: { role: normalizedRole },
      order: { versionNumber: 'DESC' },
      take: 10,
    });

    return versions;
  }

  async restoreVersion(
    role: string,
    versionId: number,
    adminEmail: string,
    adminName: string,
  ) {
    const normalizedRole = role.toLowerCase();

    if (
      !['admin', 'manager', 'executive', 'seller', 'telecaller'].includes(
        normalizedRole,
      )
    ) {
      throw new BadRequestException('Invalid role');
    }

    const version = await this.versionRepository.findOne({
      where: { id: versionId, role: normalizedRole },
    });

    if (!version) {
      throw new NotFoundException('Version not found');
    }

    let permission = await this.rolePermissionRepository.findOne({
      where: { role: normalizedRole },
    });

    const previousPermissions = permission
      ? {
          modules: permission.modules,
          dashboard: permission.dashboard,
        }
      : null;

    if (!permission) {
      permission = this.rolePermissionRepository.create({
        role: normalizedRole,
        modules: version.modules,
        dashboard: version.dashboard,
      });
    } else {
      permission.modules = version.modules;
      permission.dashboard = version.dashboard;
    }

    await this.rolePermissionRepository.save(permission);

    await this.createAuditLog(
      normalizedRole,
      'restore',
      previousPermissions,
      {
        modules: version.modules,
        dashboard: version.dashboard,
      },
      adminEmail,
      adminName,
    );

    await this.createVersion(
      normalizedRole,
      version.modules,
      version.dashboard,
      adminEmail,
      adminName,
    );

    await this.cleanupOldVersions(normalizedRole);

    return {
      role: permission.role,
      modules: permission.modules,
      dashboard: permission.dashboard,
      lastUpdated: permission.updatedAt,
    };
  }
}
