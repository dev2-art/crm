import { MigrationInterface, QueryRunner } from 'typeorm';

export class CompatProdSchemaPatch1764165100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE departments 
      ADD COLUMN IF NOT EXISTS code VARCHAR(50),
      ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_departments_code ON departments(code);
      CREATE INDEX IF NOT EXISTS idx_departments_name ON departments(name);
      CREATE INDEX IF NOT EXISTS idx_departments_active ON departments(is_active);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        logo_url VARCHAR(500),
        primary_contact_name VARCHAR(255),
        primary_email VARCHAR(255),
        phone VARCHAR(20),
        status VARCHAR(20) DEFAULT 'active',
        plan_id INTEGER,
        entitlements_version INTEGER DEFAULT 1,
        tenant_admin_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_companies_slug ON companies(slug);
      CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status);
    `);

    await queryRunner.query(`
      INSERT INTO companies (id, name, slug, status, entitlements_version)
      SELECT 1, 'Default Company', 'default-company', 'active', 1
      WHERE NOT EXISTS (SELECT 1 FROM companies WHERE id = 1);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS modules (
        key VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        display_order INTEGER DEFAULT 0
      );
    `);

    await queryRunner.query(`
      INSERT INTO modules (key, name, description, display_order)
      SELECT * FROM (VALUES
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
      ) AS v(key, name, description, display_order)
      WHERE NOT EXISTS (SELECT 1 FROM modules LIMIT 1);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS hr_roles (
        id SERIAL PRIMARY KEY,
        company_id INTEGER NOT NULL,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(150) NOT NULL,
        level INTEGER DEFAULT 1,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(company_id, code)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_hr_roles_company ON hr_roles(company_id);
      CREATE INDEX IF NOT EXISTS idx_hr_roles_code ON hr_roles(code);
      CREATE INDEX IF NOT EXISTS idx_hr_roles_name ON hr_roles(name);
      CREATE INDEX IF NOT EXISTS idx_hr_roles_active ON hr_roles(is_active);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS company_roles (
        id SERIAL PRIMARY KEY,
        company_id INTEGER NOT NULL,
        template_id INTEGER,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        is_locked BOOLEAN DEFAULT true,
        permissions_version INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(company_id, name)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_company_roles_company ON company_roles(company_id);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        id SERIAL PRIMARY KEY,
        role VARCHAR(50) NOT NULL,
        module VARCHAR(50) NOT NULL,
        action VARCHAR(20) NOT NULL,
        allowed BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(role, module, action)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role);
    `);

    console.log('CompatProdSchemaPatch: Successfully patched production schema');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log('CompatProdSchemaPatch: Down migration skipped to preserve data');
  }
}
