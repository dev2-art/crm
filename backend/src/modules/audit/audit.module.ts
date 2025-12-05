import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditService } from './audit.service';
import { HRAuditLog } from '../../database/entities/hr-audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HRAuditLog])],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
