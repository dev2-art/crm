import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateModulesAndFeatures1763030800000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'modules',
        columns: [
          {
            name: 'key',
            type: 'varchar',
            length: '50',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'display_order',
            type: 'integer',
            default: 0,
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'features',
        columns: [
          {
            name: 'key',
            type: 'varchar',
            length: '100',
            isPrimary: true,
          },
          {
            name: 'module_key',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '150',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'feature_type',
            type: 'varchar',
            length: '20',
            default: "'feature'",
          },
          {
            name: 'display_order',
            type: 'integer',
            default: 0,
          },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'features',
      new TableForeignKey({
        name: 'FK_features_module',
        columnNames: ['module_key'],
        referencedTableName: 'modules',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'company_modules',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'company_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'module_key',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'enabled',
            type: 'boolean',
            default: true,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'company_modules',
      new TableIndex({
        name: 'UQ_company_modules_company_module',
        columnNames: ['company_id', 'module_key'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'company_modules',
      new TableIndex({
        name: 'IDX_company_modules_company',
        columnNames: ['company_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'company_modules',
      new TableForeignKey({
        name: 'FK_company_modules_company',
        columnNames: ['company_id'],
        referencedTableName: 'companies',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'company_modules',
      new TableForeignKey({
        name: 'FK_company_modules_module',
        columnNames: ['module_key'],
        referencedTableName: 'modules',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'company_features',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'company_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'feature_key',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'enabled',
            type: 'boolean',
            default: true,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'company_features',
      new TableIndex({
        name: 'UQ_company_features_company_feature',
        columnNames: ['company_id', 'feature_key'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'company_features',
      new TableIndex({
        name: 'IDX_company_features_company',
        columnNames: ['company_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'company_features',
      new TableForeignKey({
        name: 'FK_company_features_company',
        columnNames: ['company_id'],
        referencedTableName: 'companies',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'company_features',
      new TableForeignKey({
        name: 'FK_company_features_feature',
        columnNames: ['feature_key'],
        referencedTableName: 'features',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.query(`
      INSERT INTO modules (key, name, description, display_order) VALUES
      ('leads', 'Lead Management', 'Manage leads and prospects', 1),
      ('quotes', 'Quote Builder', 'Create and manage quotes', 2),
      ('vendors', 'Vendor Management', 'Manage vendors and suppliers', 3),
      ('activities', 'Activity Tracking', 'Track activities and tasks', 4),
      ('hr', 'Human Resources', 'Employee and HR management', 5),
      ('hr_payroll', 'HR Payroll (Advanced)', 'Advanced payroll processing', 6),
      ('team', 'Team Management', 'Manage teams and assignments', 7),
      ('marketing', 'Marketing', 'Marketing campaigns and analytics', 8),
      ('operations', 'Operations', 'Operational management', 9),
      ('customer', 'Customer Management', 'Customer relationship management', 10),
      ('finance', 'Financial Management', 'Financial tracking and reporting', 11),
      ('analytics', 'Analytics & AI', 'Analytics and AI insights', 12),
      ('documents', 'Document Vault', 'Document management system', 13),
      ('communication', 'Communication', 'Communication tools', 14),
      ('system', 'System Administration', 'System settings and configuration', 15)
    `);

    await queryRunner.query(`
      INSERT INTO features (key, module_key, name, description, feature_type, display_order) VALUES
      ('hr.employees.view', 'hr', 'View Employees', 'View employee list and details', 'feature', 1),
      ('hr.employees.add', 'hr', 'Add Employee', 'Add new employees', 'feature', 2),
      ('hr.employees.edit', 'hr', 'Edit Employee', 'Edit employee information', 'feature', 3),
      ('hr.employees.delete', 'hr', 'Delete Employee', 'Delete employees', 'feature', 4),
      ('hr.departments.view', 'hr', 'View Departments', 'View department list', 'feature', 5),
      ('hr.departments.manage', 'hr', 'Manage Departments', 'Create, edit, delete departments', 'feature', 6),
      ('hr.roles.view', 'hr', 'View Roles', 'View role list', 'feature', 7),
      ('hr.roles.manage', 'hr', 'Manage Roles', 'Create, edit, delete roles', 'feature', 8),
      ('hr.leaves.view', 'hr', 'View Leave Requests', 'View leave requests', 'feature', 9),
      ('hr.leaves.apply', 'hr', 'Apply for Leave', 'Submit leave requests', 'feature', 10),
      ('hr.leaves.approve', 'hr', 'Approve Leave Requests', 'Approve/reject leave requests', 'feature', 11),
      ('hr.analytics.basic', 'hr', 'Basic HR Analytics', 'View basic HR analytics', 'feature', 12),
      ('hr.analytics.advanced', 'hr', 'Advanced HR Analytics', 'View advanced HR analytics and reports', 'feature', 13),
      ('hr.export', 'hr', 'Export HR Data', 'Export HR data to various formats', 'feature', 14)
    `);

    await queryRunner.query(`
      INSERT INTO features (key, module_key, name, description, feature_type, display_order) VALUES
      ('hr_payroll.view', 'hr_payroll', 'View Payroll', 'View payroll information', 'feature', 1),
      ('hr_payroll.bulk', 'hr_payroll', 'Bulk Payroll Processing', 'Process payroll in bulk', 'feature', 2),
      ('hr_payroll.salary.view', 'hr_payroll', 'View Salary', 'View salary information', 'feature', 3),
      ('hr_payroll.salary.revision', 'hr_payroll', 'Salary Revision', 'Revise employee salaries', 'feature', 4)
    `);

    await queryRunner.query(`
      INSERT INTO features (key, module_key, name, description, feature_type, display_order) VALUES
      ('leads.view', 'leads', 'View Leads', 'View lead list and details', 'feature', 1),
      ('leads.create', 'leads', 'Create Lead', 'Create new leads', 'feature', 2),
      ('leads.edit', 'leads', 'Edit Lead', 'Edit lead information', 'feature', 3),
      ('leads.delete', 'leads', 'Delete Lead', 'Delete leads', 'feature', 4),
      ('quotes.view', 'quotes', 'View Quotes', 'View quote list and details', 'feature', 1),
      ('quotes.create', 'quotes', 'Create Quote', 'Create new quotes', 'feature', 2),
      ('quotes.edit', 'quotes', 'Edit Quote', 'Edit quote information', 'feature', 3),
      ('quotes.delete', 'quotes', 'Delete Quote', 'Delete quotes', 'feature', 4),
      ('vendors.view', 'vendors', 'View Vendors', 'View vendor list and details', 'feature', 1),
      ('vendors.create', 'vendors', 'Create Vendor', 'Create new vendors', 'feature', 2),
      ('vendors.edit', 'vendors', 'Edit Vendor', 'Edit vendor information', 'feature', 3),
      ('vendors.delete', 'vendors', 'Delete Vendor', 'Delete vendors', 'feature', 4),
      ('activities.view', 'activities', 'View Activities', 'View activity list', 'feature', 1),
      ('activities.create', 'activities', 'Create Activity', 'Create new activities', 'feature', 2),
      ('activities.edit', 'activities', 'Edit Activity', 'Edit activities', 'feature', 3),
      ('activities.delete', 'activities', 'Delete Activity', 'Delete activities', 'feature', 4)
    `);

    await queryRunner.query(`
      INSERT INTO company_modules (company_id, module_key, enabled)
      SELECT 1, key, true FROM modules
    `);

    await queryRunner.query(`
      INSERT INTO company_features (company_id, feature_key, enabled)
      SELECT 1, key, true FROM features
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('company_features');
    await queryRunner.dropTable('company_modules');
    await queryRunner.dropTable('features');
    await queryRunner.dropTable('modules');
  }
}
