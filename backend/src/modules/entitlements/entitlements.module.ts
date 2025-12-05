import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { EntitlementsService } from './entitlements.service';
import { Company } from '../../database/entities/company.entity';
import { CompanyModule as CompanyModuleEntity } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      CompanyModuleEntity,
      CompanyFeature,
      UserRoleAssignment,
      RolePermissionNew,
    ]),
    CacheModule.register({
      ttl: 3600, // 1 hour default TTL
      max: 1000, // Maximum number of items in cache
    }),
  ],
  providers: [EntitlementsService],
  exports: [EntitlementsService],
})
export class EntitlementsModule {}
