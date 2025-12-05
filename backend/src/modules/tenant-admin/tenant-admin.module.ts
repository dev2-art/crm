import { Module } from '@nestjs/common';
import { TenantAdminController } from './tenant-admin.controller';
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [CompaniesModule],
  controllers: [TenantAdminController],
})
export class TenantAdminModule {}
