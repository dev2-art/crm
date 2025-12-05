import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyRolesController } from './company-roles.controller';
import { CompanyRolesService } from './company-roles.service';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { RoleFeaturePermission } from '../../database/entities/role-feature-permission.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyRole,
      RolePermissionNew,
      CompanyModule,
      CompanyFeature,
      RoleFeaturePermission,
      ModuleEntity,
      Feature,
    ]),
  ],
  controllers: [CompanyRolesController],
  providers: [CompanyRolesService],
  exports: [CompanyRolesService],
})
export class CompanyRolesModule {}
