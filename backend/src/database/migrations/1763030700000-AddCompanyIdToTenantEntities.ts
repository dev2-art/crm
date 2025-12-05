import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class AddCompanyIdToTenantEntities1763030700000
  implements MigrationInterface
{
  private readonly tenantTables = [
    'users',
    'employee_master',
    'departments',
    'hr_roles',
    'leave_types',
    'leave_requests',
    'leave_balances',
    'leads',
    'quotes',
    'quote_items',
    'vendors',
    'activities',
    'employee_addresses',
    'employee_bank_accounts',
    'employee_documents',
    'employee_positions',
    'attendance_logs',
    'hr_audit_logs',
  ];

  public async up(queryRunner: QueryRunner): Promise<void> {
    const existingTables: string[] = [];
    
    for (const tableName of this.tenantTables) {
      const tableExists = await queryRunner.hasTable(tableName);
      if (tableExists) {
        existingTables.push(tableName);
        const table = await queryRunner.getTable(tableName);
        const hasCompanyId = table?.columns.find(col => col.name === 'company_id');
        
        if (!hasCompanyId) {
          await queryRunner.addColumn(
            tableName,
            new TableColumn({
              name: 'company_id',
              type: 'integer',
              isNullable: true,
            }),
          );
        }
      }
    }

    for (const tableName of existingTables) {
      await queryRunner.query(`
        UPDATE ${tableName}
        SET company_id = 1
        WHERE company_id IS NULL
      `);
    }

    for (const tableName of existingTables) {
      await queryRunner.query(`
        CREATE INDEX IF NOT EXISTS "IDX_${tableName}_company" ON ${tableName} (company_id)
      `);
    }

    if (existingTables.includes('departments')) {
      await queryRunner.query(
        `ALTER TABLE departments DROP CONSTRAINT IF EXISTS "UQ_departments_code"`,
      );
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_departments_company_code" ON departments (company_id, code)
      `);
    }

    if (existingTables.includes('hr_roles')) {
      await queryRunner.query(
        `ALTER TABLE hr_roles DROP CONSTRAINT IF EXISTS "UQ_hr_roles_code"`,
      );
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_hr_roles_company_code" ON hr_roles (company_id, code)
      `);
    }

    if (existingTables.includes('leave_types')) {
      await queryRunner.query(
        `ALTER TABLE leave_types DROP CONSTRAINT IF EXISTS "UQ_leave_types_code"`,
      );
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_leave_types_company_code" ON leave_types (company_id, code)
      `);
    }

    if (existingTables.includes('employee_master')) {
      await queryRunner.query(`
        DROP INDEX IF EXISTS "UQ_employee_master_emp_code"
      `);
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_employee_master_company_emp_code" ON employee_master (company_id, emp_code)
        WHERE emp_code IS NOT NULL
      `);

      await queryRunner.query(`
        DROP INDEX IF EXISTS "UQ_employee_master_email"
      `);
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_employee_master_company_email" ON employee_master (company_id, email)
      `);
    }

    if (existingTables.includes('quotes')) {
      await queryRunner.query(`
        DROP INDEX IF EXISTS "UQ_quotes_quote_number"
      `);
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_quotes_company_quote_number" ON quotes (company_id, quote_number)
      `);
    }

    if (existingTables.includes('vendors')) {
      await queryRunner.query(`
        DROP INDEX IF EXISTS "UQ_vendors_vendor_id"
      `);
      await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "UQ_vendors_company_vendor_id" ON vendors (company_id, vendor_id)
      `);
    }

    for (const tableName of existingTables) {
      await queryRunner.query(`
        ALTER TABLE ${tableName} ALTER COLUMN company_id SET NOT NULL
      `);
    }

    for (const tableName of existingTables) {
      await queryRunner.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'FK_${tableName}_company'
          ) THEN
            ALTER TABLE ${tableName} ADD CONSTRAINT "FK_${tableName}_company" 
            FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT ON UPDATE CASCADE;
          END IF;
        END $$;
      `);
    }

    const usersTable = await queryRunner.getTable('users');
    const hasIsSystemOwner = usersTable?.columns.find(
      (col) => col.name === 'is_system_owner',
    );

    if (!hasIsSystemOwner) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'is_system_owner',
          type: 'boolean',
          default: false,
          isNullable: false,
        }),
      );
    }

    await queryRunner.query(`
      UPDATE users
      SET is_system_owner = true
      WHERE email = 'admin@tripandevent.com'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('users', 'is_system_owner');

    for (const tableName of this.tenantTables) {
      await queryRunner.dropForeignKey(tableName, `FK_${tableName}_company`);
    }

    for (const tableName of this.tenantTables) {
      await queryRunner.dropIndex(tableName, `IDX_${tableName}_company`);
    }

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_departments_company_code"`,
    );
    await queryRunner.query(
      `ALTER TABLE departments ADD CONSTRAINT "UQ_departments_code" UNIQUE (code)`,
    );

    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_hr_roles_company_code"`);
    await queryRunner.query(
      `ALTER TABLE hr_roles ADD CONSTRAINT "UQ_hr_roles_code" UNIQUE (code)`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_leave_types_company_code"`,
    );
    await queryRunner.query(
      `ALTER TABLE leave_types ADD CONSTRAINT "UQ_leave_types_code" UNIQUE (code)`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_employee_master_company_emp_code"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_employee_master_emp_code" ON employee_master (emp_code) WHERE emp_code IS NOT NULL`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_employee_master_company_email"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_employee_master_email" ON employee_master (email)`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_quotes_company_quote_number"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_quotes_quote_number" ON quotes (quote_number)`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_vendors_company_vendor_id"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_vendors_vendor_id" ON vendors (vendor_id)`,
    );

    for (const tableName of this.tenantTables) {
      await queryRunner.dropColumn(tableName, 'company_id');
    }
  }
}
