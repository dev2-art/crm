import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { Employee } from '../../database/entities/employee.entity';
import { EmployeeAddress } from '../../database/entities/employee-address.entity';
import { EmployeeBankAccount } from '../../database/entities/employee-bank-account.entity';
import { EmployeePosition } from '../../database/entities/employee-position.entity';
import { Department } from '../../database/entities/department.entity';
import { HRRole } from '../../database/entities/hr-role.entity';
import { User } from '../../database/entities/user.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { AuditModule } from '../audit/audit.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Employee,
      EmployeeAddress,
      EmployeeBankAccount,
      EmployeePosition,
      Department,
      HRRole,
      User,
      CompanyRole,
    ]),
    AuditModule,
    EntitlementsModule,
    UsersModule,
  ],
  controllers: [EmployeesController],
  providers: [EmployeesService],
  exports: [EmployeesService],
})
export class EmployeesModule {}
