import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateRBACTemplatesAndRoles1763030900000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'role_templates',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'key',
            type: 'varchar',
            length: '50',
            isUnique: true,
            isNullable: false,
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
            name: 'is_system_default',
            type: 'boolean',
            default: false,
          },
          {
            name: 'permissions_version',
            type: 'integer',
            default: 1,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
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

    await queryRunner.createTable(
      new Table({
        name: 'template_permissions',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'template_id',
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
            name: 'action',
            type: 'varchar',
            length: '20',
            isNullable: false,
          },
          {
            name: 'allow',
            type: 'boolean',
            default: true,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'template_permissions',
      new TableIndex({
        name: 'UQ_template_permissions_template_module_action',
        columnNames: ['template_id', 'module_key', 'action'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'template_permissions',
      new TableIndex({
        name: 'IDX_template_permissions_template',
        columnNames: ['template_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'template_permissions',
      new TableForeignKey({
        name: 'FK_template_permissions_template',
        columnNames: ['template_id'],
        referencedTableName: 'role_templates',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'template_permissions',
      new TableForeignKey({
        name: 'FK_template_permissions_module',
        columnNames: ['module_key'],
        referencedTableName: 'modules',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'company_roles',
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
            name: 'template_id',
            type: 'integer',
            isNullable: true,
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
            name: 'is_locked',
            type: 'boolean',
            default: true,
          },
          {
            name: 'permissions_version',
            type: 'integer',
            default: 1,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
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
      'company_roles',
      new TableIndex({
        name: 'UQ_company_roles_company_name',
        columnNames: ['company_id', 'name'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'company_roles',
      new TableIndex({
        name: 'IDX_company_roles_company',
        columnNames: ['company_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'company_roles',
      new TableForeignKey({
        name: 'FK_company_roles_company',
        columnNames: ['company_id'],
        referencedTableName: 'companies',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'company_roles',
      new TableForeignKey({
        name: 'FK_company_roles_template',
        columnNames: ['template_id'],
        referencedTableName: 'role_templates',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'role_permissions_new',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'company_role_id',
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
            name: 'action',
            type: 'varchar',
            length: '20',
            isNullable: false,
          },
          {
            name: 'allow',
            type: 'boolean',
            default: true,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'role_permissions_new',
      new TableIndex({
        name: 'UQ_role_permissions_new_role_module_action',
        columnNames: ['company_role_id', 'module_key', 'action'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'role_permissions_new',
      new TableIndex({
        name: 'IDX_role_permissions_new_role',
        columnNames: ['company_role_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'role_permissions_new',
      new TableForeignKey({
        name: 'FK_role_permissions_new_role',
        columnNames: ['company_role_id'],
        referencedTableName: 'company_roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'role_permissions_new',
      new TableForeignKey({
        name: 'FK_role_permissions_new_module',
        columnNames: ['module_key'],
        referencedTableName: 'modules',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'user_role_assignments',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'company_role_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'assigned_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'user_role_assignments',
      new TableIndex({
        name: 'UQ_user_role_assignments_user_role',
        columnNames: ['user_id', 'company_role_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'user_role_assignments',
      new TableIndex({
        name: 'IDX_user_role_assignments_user',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'user_role_assignments',
      new TableForeignKey({
        name: 'FK_user_role_assignments_user',
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'user_role_assignments',
      new TableForeignKey({
        name: 'FK_user_role_assignments_role',
        columnNames: ['company_role_id'],
        referencedTableName: 'company_roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.query(`
      INSERT INTO role_templates (key, name, description, is_system_default, permissions_version) VALUES
      ('company_admin', 'Company Administrator', 'Full access to all company modules and features', true, 1),
      ('hr_head', 'HR Head', 'Full access to HR and payroll modules', true, 1),
      ('manager', 'Manager', 'Access to leads, quotes, vendors, and team management', true, 1),
      ('executive', 'Executive', 'Access to leads, quotes, and customer management', true, 1),
      ('viewer', 'Viewer', 'Read-only access to selected modules', true, 1)
    `);

    await queryRunner.query(`
      INSERT INTO template_permissions (template_id, module_key, action, allow)
      SELECT 
        (SELECT id FROM role_templates WHERE key = 'company_admin'),
        m.key,
        a.action,
        true
      FROM modules m
      CROSS JOIN (VALUES ('view'), ('create'), ('edit'), ('delete')) AS a(action)
    `);

    await queryRunner.query(`
      INSERT INTO template_permissions (template_id, module_key, action, allow)
      SELECT 
        (SELECT id FROM role_templates WHERE key = 'hr_head'),
        m.key,
        a.action,
        true
      FROM modules m
      CROSS JOIN (VALUES ('view'), ('create'), ('edit'), ('delete')) AS a(action)
      WHERE m.key IN ('hr', 'hr_payroll')
    `);

    await queryRunner.query(`
      INSERT INTO template_permissions (template_id, module_key, action, allow)
      SELECT 
        (SELECT id FROM role_templates WHERE key = 'manager'),
        m.key,
        a.action,
        CASE 
          WHEN a.action = 'delete' AND m.key IN ('vendors', 'activities', 'marketing', 'documents', 'communication') THEN false
          ELSE true
        END
      FROM modules m
      CROSS JOIN (VALUES ('view'), ('create'), ('edit'), ('delete')) AS a(action)
      WHERE m.key IN ('leads', 'quotes', 'vendors', 'activities', 'team', 'marketing', 'customer', 'documents', 'communication', 'finance', 'analytics', 'operations')
    `);

    await queryRunner.query(`
      INSERT INTO template_permissions (template_id, module_key, action, allow)
      SELECT 
        (SELECT id FROM role_templates WHERE key = 'executive'),
        m.key,
        a.action,
        CASE 
          WHEN a.action = 'delete' THEN false
          ELSE true
        END
      FROM modules m
      CROSS JOIN (VALUES ('view'), ('create'), ('edit'), ('delete')) AS a(action)
      WHERE m.key IN ('leads', 'quotes', 'vendors', 'customer', 'analytics', 'documents', 'communication', 'marketing')
    `);

    await queryRunner.query(`
      INSERT INTO template_permissions (template_id, module_key, action, allow)
      SELECT 
        (SELECT id FROM role_templates WHERE key = 'viewer'),
        m.key,
        'view',
        true
      FROM modules m
      WHERE m.key NOT IN ('system')
    `);

    await queryRunner.query(`
      INSERT INTO company_roles (company_id, template_id, name, description, is_locked, permissions_version)
      SELECT 
        1,
        id,
        name,
        description,
        true,
        1
      FROM role_templates
      WHERE is_system_default = true
    `);

    await queryRunner.query(`
      INSERT INTO role_permissions_new (company_role_id, module_key, action, allow)
      SELECT 
        cr.id,
        tp.module_key,
        tp.action,
        tp.allow
      FROM company_roles cr
      JOIN role_templates rt ON cr.template_id = rt.id
      JOIN template_permissions tp ON tp.template_id = rt.id
      WHERE cr.company_id = 1
    `);

    await queryRunner.query(`
      INSERT INTO user_role_assignments (user_id, company_role_id)
      SELECT 
        u.id,
        cr.id
      FROM users u
      JOIN company_roles cr ON cr.company_id = u.company_id
      JOIN role_templates rt ON cr.template_id = rt.id
      WHERE u.is_system_owner = false
        AND rt.key = CASE 
          WHEN u.role = 'admin' THEN 'company_admin'
          WHEN u.role = 'manager' THEN 'manager'
          WHEN u.role = 'executive' THEN 'executive'
          WHEN u.role = 'seller' THEN 'executive'
          WHEN u.role = 'telecaller' THEN 'executive'
          ELSE 'viewer'
        END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('user_role_assignments');
    await queryRunner.dropTable('role_permissions_new');
    await queryRunner.dropTable('company_roles');
    await queryRunner.dropTable('template_permissions');
    await queryRunner.dropTable('role_templates');
  }
}
