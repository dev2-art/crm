import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenumberEmployeeCodesPerCompany1764189000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create employee_code_sequences table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_code_sequences (
        company_id INTEGER PRIMARY KEY,
        last_number INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master 
      DROP CONSTRAINT IF EXISTS "UQ_employee_master_company_id_emp_code";
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master 
      DROP CONSTRAINT IF EXISTS "UQ_employee_master_company_emp_code";
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "UQ_employee_master_company_emp_code";
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_employee_master_company_id_emp_code";
    `);

    // Renumber existing employees per company to be sequential
    await queryRunner.query(`
      WITH numbered_employees AS (
        SELECT 
          id,
          company_id,
          ROW_NUMBER() OVER (PARTITION BY company_id ORDER BY created_at, id) as seq
        FROM employee_master
      )
      UPDATE employee_master em
      SET emp_code = 'EMP' || LPAD(ne.seq::text, 4, '0')
      FROM numbered_employees ne
      WHERE em.id = ne.id;
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master 
      ADD CONSTRAINT "UQ_employee_master_company_id_emp_code" 
      UNIQUE (company_id, emp_code);
    `);

    // Initialize sequence table with max numbers per company
    await queryRunner.query(`
      INSERT INTO employee_code_sequences (company_id, last_number)
      SELECT 
        company_id,
        COUNT(*) as last_number
      FROM employee_master
      GROUP BY company_id
      ON CONFLICT (company_id) DO UPDATE
      SET last_number = EXCLUDED.last_number;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS employee_code_sequences;`);
    // Note: Cannot restore original emp_code values
  }
}
