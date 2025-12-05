import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../../database/entities/employee.entity';

@Injectable()
export class EmployeeIdGeneratorService {
  private readonly logger = new Logger(EmployeeIdGeneratorService.name);

  constructor(
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
  ) {}

  async generateEmployeeCode(companyId: number): Promise<string> {
    try {
      // Get the highest sequence number for this company
      const lastEmployee = await this.employeesRepository
        .createQueryBuilder('emp')
        .where('emp.company_id = :companyId', { companyId })
        .andWhere('emp.emp_code IS NOT NULL')
        .orderBy('emp.id', 'DESC')
        .limit(1)
        .getOne();

      let sequence = 1;
      if (lastEmployee && lastEmployee.empCode) {
        // Extract sequence from empCode (e.g., "EMP-1-00001" -> 1)
        const match = lastEmployee.empCode.match(/(\d+)$/);
        if (match) {
          sequence = parseInt(match[1], 10) + 1;
        }
      }

      // Format: EMP-{COMPANY_ID}-{SEQUENCE} (e.g., EMP-1-00001)
      const empCode = `EMP-${companyId}-${String(sequence).padStart(5, '0')}`;

      this.logger.log(
        `[EMPLOYEE-ID-GEN] Generated empCode: ${empCode} for company: ${companyId}`,
      );

      return empCode;
    } catch (error) {
      this.logger.error(
        `[EMPLOYEE-ID-GEN] Error generating employee code for company ${companyId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
