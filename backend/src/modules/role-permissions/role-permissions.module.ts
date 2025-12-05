import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePermissionsController } from './role-permissions.controller';
import { RolePermissionsService } from './role-permissions.service';
import { RolePermission } from './entities/role-permission.entity';
import { RolePermissionAuditLog } from './entities/role-permission-audit-log.entity';
import { RolePermissionVersion } from './entities/role-permission-version.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RolePermission,
      RolePermissionAuditLog,
      RolePermissionVersion,
    ]),
  ],
  controllers: [RolePermissionsController],
  providers: [RolePermissionsService],
  exports: [RolePermissionsService],
})
export class RolePermissionsModule {}
