import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HRRolesService } from './hr-roles.service';
import { HRRolesController } from './hr-roles.controller';
import { HRRole } from '../../database/entities/hr-role.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { EntitlementsModule } from '../entitlements/entitlements.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([HRRole, CompanyRole, RolePermissionNew]),
    EntitlementsModule,
  ],
  controllers: [HRRolesController],
  providers: [HRRolesService],
  exports: [HRRolesService],
})
export class HRRolesModule {}
