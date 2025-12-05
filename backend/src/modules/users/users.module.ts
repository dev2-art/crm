import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { Department } from '../../database/entities/department.entity';
import { Employee } from '../../database/entities/employee.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { AuditLog } from '../../database/entities/audit-log.entity';
import { HRRole } from '../../database/entities/hr-role.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      CompanyRole,
      UserRoleAssignment,
      UserModuleException,
      UserFeatureException,
      CompanyModule,
      CompanyFeature,
      ModuleEntity,
      Feature,
      Department,
      Employee,
      RolePermissionNew,
      AuditLog,
      HRRole,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
