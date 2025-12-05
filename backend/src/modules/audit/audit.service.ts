import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HRAuditLog } from '../../database/entities/hr-audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(HRAuditLog)
    private auditLogsRepository: Repository<HRAuditLog>,
  ) {}

  async log(
    action: string,
    actorUserId: number,
    targetEmployeeId?: number,
    before?: any,
    after?: any,
    metadata?: any,
  ): Promise<HRAuditLog> {
    const auditLog = this.auditLogsRepository.create({
      action,
      actorUserId,
      targetEmployeeId,
      before,
      after,
      metadata,
    });

    return await this.auditLogsRepository.save(auditLog);
  }

  async findByEmployee(
    employeeId: number,
    limit: number = 50,
  ): Promise<HRAuditLog[]> {
    return await this.auditLogsRepository.find({
      where: { targetEmployeeId: employeeId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findRecent(limit: number = 100): Promise<HRAuditLog[]> {
    return await this.auditLogsRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
