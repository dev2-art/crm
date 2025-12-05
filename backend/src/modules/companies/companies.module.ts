import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompaniesService } from './companies.service';
import { CompaniesController } from './companies.controller';
import { Company } from '../../database/entities/company.entity';
import { CompanyModule as CompanyModuleEntity } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { AuditLog } from '../../database/entities/audit-log.entity';
import { RoleTemplate } from '../../database/entities/role-template.entity';
import { TemplatePermission } from '../../database/entities/template-permission.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      CompanyModuleEntity,
      CompanyFeature,
      ModuleEntity,
      Feature,
      User,
      CompanyRole,
      UserRoleAssignment,
      AuditLog,
      RoleTemplate,
      TemplatePermission,
      RolePermissionNew,
    ]),
  ],
  controllers: [CompaniesController],
  providers: [CompaniesService],
  exports: [CompaniesService],
})
export class CompaniesModule {}
