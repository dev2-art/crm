import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import redisConfig from './config/redis.config';

import { AuthModule } from './modules/auth/auth.module';
import { VendorsModule } from './modules/vendors/vendors.module';
import { ActivitiesModule } from './modules/activities/activities.module';
import { LeadsModule } from './modules/leads/leads.module';
import { QuotesModule } from './modules/quotes/quotes.module';
import { RolePermissionsModule } from './modules/role-permissions/role-permissions.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { LeavesModule } from './modules/leaves/leaves.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { HrModule } from './modules/hr/hr.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { HRRolesModule } from './modules/hr-roles/hr-roles.module';
import { StorageModule } from './modules/storage/storage.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { AuditModule } from './modules/audit/audit.module';
import { LeaveTypesModule } from './modules/leave-types/leave-types.module';
import { LeaveRequestsModule } from './modules/leave-requests/leave-requests.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { EntitlementsModule } from './modules/entitlements/entitlements.module';
import { UsersModule } from './modules/users/users.module';
import { CompanyRolesModule } from './modules/company-roles/company-roles.module';
import { UserExceptionsModule } from './modules/user-exceptions/user-exceptions.module';
import { TenantAdminModule } from './modules/tenant-admin/tenant-admin.module';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { CompanyScopeGuard } from './common/guards/company-scope.guard';
import { Company } from './database/entities/company.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig, redisConfig],
      envFilePath: ['.env'],
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database'),
      }),
      inject: [ConfigService],
    }),

    TypeOrmModule.forFeature([Company]),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),

    AuthModule,
    VendorsModule,
    ActivitiesModule,
    LeadsModule,
    QuotesModule,
    RolePermissionsModule,
    EmployeesModule,
    LeavesModule,
    AttendanceModule,
    HrModule,
    DepartmentsModule,
    HRRolesModule,
    StorageModule,
    DocumentsModule,
    AuditModule,
    LeaveTypesModule,
    LeaveRequestsModule,
    CompaniesModule,
    EntitlementsModule,
    UsersModule,
    CompanyRolesModule,
    UserExceptionsModule,
    TenantAdminModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CompanyScopeGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
