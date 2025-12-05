import { MigrationInterface, QueryRunner } from 'typeorm';

export class HRD3EnterpriseSchema1731246000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE SEQUENCE IF NOT EXISTS emp_code_seq START 1;
    `);

    const departmentsExists = await queryRunner.hasTable('departments');
    
    if (!departmentsExists) {
      await queryRunner.query(`
        CREATE TABLE departments (
          id SERIAL PRIMARY KEY,
          code VARCHAR(50) UNIQUE NOT NULL,
          name VARCHAR(150) NOT NULL,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } else {
      await queryRunner.query(`
        ALTER TABLE departments 
        ADD COLUMN IF NOT EXISTS code VARCHAR(50),
        ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
      `);
      
      await queryRunner.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'departments_code_key'
          ) THEN
            ALTER TABLE departments ADD CONSTRAINT departments_code_key UNIQUE (code);
          END IF;
        END $$;
      `);
    }

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_departments_code ON departments(code);
      CREATE INDEX IF NOT EXISTS idx_departments_name ON departments(name);
      CREATE INDEX IF NOT EXISTS idx_departments_active ON departments(is_active);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS hr_roles (
        id SERIAL PRIMARY KEY,
        code VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        level INT DEFAULT 1,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_hr_roles_code ON hr_roles(code);
      CREATE INDEX IF NOT EXISTS idx_hr_roles_name ON hr_roles(name);
      CREATE INDEX IF NOT EXISTS idx_hr_roles_active ON hr_roles(is_active);
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master 
      ADD COLUMN IF NOT EXISTS first_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS middle_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS last_name VARCHAR(100),
      ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS office_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS office_phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS exit_date DATE,
      ADD COLUMN IF NOT EXISTS aadhaar_no VARCHAR(20),
      ADD COLUMN IF NOT EXISTS pan_no VARCHAR(20),
      ADD COLUMN IF NOT EXISTS voter_id VARCHAR(50),
      ADD COLUMN IF NOT EXISTS qualification VARCHAR(255),
      ADD COLUMN IF NOT EXISTS health_insurance_policy VARCHAR(100),
      ADD COLUMN IF NOT EXISTS department_id INT,
      ADD COLUMN IF NOT EXISTS role_id INT;
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master
      ADD CONSTRAINT fk_employee_department 
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE employee_master
      ADD CONSTRAINT fk_employee_role 
      FOREIGN KEY (role_id) REFERENCES hr_roles(id) ON DELETE SET NULL;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_addresses (
        id SERIAL PRIMARY KEY,
        employee_id INT NOT NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('present', 'permanent')),
        address_line1 VARCHAR(255),
        address_line2 VARCHAR(255),
        city VARCHAR(100),
        state VARCHAR(100),
        zip VARCHAR(20),
        country VARCHAR(100) DEFAULT 'India',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee_master(id) ON DELETE CASCADE,
        UNIQUE (employee_id, type)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_addresses_emp ON employee_addresses(employee_id);
      CREATE INDEX IF NOT EXISTS idx_employee_addresses_type ON employee_addresses(type);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_bank_accounts (
        id SERIAL PRIMARY KEY,
        employee_id INT NOT NULL,
        bank_name VARCHAR(150),
        branch_name VARCHAR(150),
        ifsc_code VARCHAR(20),
        account_no VARCHAR(100),
        is_primary BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee_master(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_bank_emp ON employee_bank_accounts(employee_id);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_documents (
        id SERIAL PRIMARY KEY,
        employee_id INT NOT NULL,
        doc_type VARCHAR(50) NOT NULL CHECK (doc_type IN ('photo', 'aadhaar', 'pan', 'voter_card', 'passport', 'signature', 'contract', 'other')),
        s3_key VARCHAR(500) NOT NULL,
        original_filename VARCHAR(255),
        content_type VARCHAR(100),
        size_bytes BIGINT,
        etag VARCHAR(100),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'superseded', 'deleted')),
        uploaded_by INT,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee_master(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_documents_emp ON employee_documents(employee_id);
      CREATE INDEX IF NOT EXISTS idx_employee_documents_type ON employee_documents(doc_type);
      CREATE INDEX IF NOT EXISTS idx_employee_documents_status ON employee_documents(status);
      CREATE INDEX IF NOT EXISTS idx_employee_documents_emp_type ON employee_documents(employee_id, doc_type);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_positions (
        id SERIAL PRIMARY KEY,
        employee_id INT NOT NULL,
        department_id INT,
        role_id INT,
        start_date DATE NOT NULL,
        end_date DATE,
        change_reason VARCHAR(255),
        changed_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee_master(id) ON DELETE CASCADE,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
        FOREIGN KEY (role_id) REFERENCES hr_roles(id) ON DELETE SET NULL
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_positions_emp ON employee_positions(employee_id);
      CREATE INDEX IF NOT EXISTS idx_employee_positions_emp_date ON employee_positions(employee_id, start_date DESC);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS hr_audit_logs (
        id SERIAL PRIMARY KEY,
        actor_user_id INT,
        action VARCHAR(100) NOT NULL,
        target_employee_id INT,
        before JSONB,
        after JSONB,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_hr_audit_actor ON hr_audit_logs(actor_user_id);
      CREATE INDEX IF NOT EXISTS idx_hr_audit_target ON hr_audit_logs(target_employee_id);
      CREATE INDEX IF NOT EXISTS idx_hr_audit_action ON hr_audit_logs(action);
      CREATE INDEX IF NOT EXISTS idx_hr_audit_created ON hr_audit_logs(created_at DESC);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_phone ON employee_master(phone);
      CREATE INDEX IF NOT EXISTS idx_employee_dept_id ON employee_master(department_id);
      CREATE INDEX IF NOT EXISTS idx_employee_role_id ON employee_master(role_id);
      CREATE INDEX IF NOT EXISTS idx_employee_exit_date ON employee_master(exit_date);
      CREATE INDEX IF NOT EXISTS idx_employee_dept_status ON employee_master(department_id, status);
      CREATE INDEX IF NOT EXISTS idx_employee_role_status ON employee_master(role_id, status);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_employee_active_dept 
      ON employee_master(department_id) 
      WHERE status = 'permanent' OR status = 'contract' OR status = 'probation';
    `);

    await queryRunner.query(`
      INSERT INTO departments (code, name, is_active) VALUES
      ('SALES', 'Sales', true),
      ('OPS', 'Operations', true),
      ('FIN', 'Finance', true),
      ('HR', 'Human Resources', true),
      ('MKT', 'Marketing', true),
      ('IT', 'Information Technology', true),
      ('MGMT', 'Management', true)
      ON CONFLICT (code) DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO hr_roles (code, name, level, is_active) VALUES
      ('EXE', 'Executive', 1, true),
      ('SR_EXE', 'Senior Executive', 2, true),
      ('MGR', 'Manager', 3, true),
      ('SR_MGR', 'Senior Manager', 4, true),
      ('DIR', 'Director', 5, true),
      ('VP', 'Vice President', 6, true),
      ('CEO', 'Chief Executive Officer', 7, true)
      ON CONFLICT (code) DO NOTHING;
    `);

    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION generate_emp_code()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.emp_code IS NULL OR NEW.emp_code = '' THEN
          NEW.emp_code := 'EMP' || LPAD(nextval('emp_code_seq')::TEXT, 4, '0');
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      DROP TRIGGER IF EXISTS trg_generate_emp_code ON employee_master;
      CREATE TRIGGER trg_generate_emp_code
      BEFORE INSERT ON employee_master
      FOR EACH ROW
      EXECUTE FUNCTION generate_emp_code();
    `);

    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION handle_employee_exit()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.exit_date IS NOT NULL AND (OLD.exit_date IS NULL OR NEW.exit_date != OLD.exit_date) THEN
          NEW.status := 'inactive';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      DROP TRIGGER IF EXISTS trg_handle_employee_exit ON employee_master;
      CREATE TRIGGER trg_handle_employee_exit
      BEFORE INSERT OR UPDATE ON employee_master
      FOR EACH ROW
      EXECUTE FUNCTION handle_employee_exit();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_handle_employee_exit ON employee_master;`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_generate_emp_code ON employee_master;`,
    );

    await queryRunner.query(`DROP FUNCTION IF EXISTS handle_employee_exit();`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS generate_emp_code();`);

    await queryRunner.query(`DROP TABLE IF EXISTS hr_audit_logs CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS employee_positions CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS employee_documents CASCADE;`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS employee_bank_accounts CASCADE;`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS employee_addresses CASCADE;`);

    await queryRunner.query(
      `ALTER TABLE employee_master DROP CONSTRAINT IF EXISTS fk_employee_role;`,
    );
    await queryRunner.query(
      `ALTER TABLE employee_master DROP CONSTRAINT IF EXISTS fk_employee_department;`,
    );

    await queryRunner.query(`
      ALTER TABLE employee_master 
      DROP COLUMN IF EXISTS role_id,
      DROP COLUMN IF EXISTS department_id,
      DROP COLUMN IF EXISTS health_insurance_policy,
      DROP COLUMN IF EXISTS qualification,
      DROP COLUMN IF EXISTS voter_id,
      DROP COLUMN IF EXISTS pan_no,
      DROP COLUMN IF EXISTS aadhaar_no,
      DROP COLUMN IF EXISTS exit_date,
      DROP COLUMN IF EXISTS office_phone,
      DROP COLUMN IF EXISTS office_email,
      DROP COLUMN IF EXISTS phone,
      DROP COLUMN IF EXISTS last_name,
      DROP COLUMN IF EXISTS middle_name,
      DROP COLUMN IF EXISTS first_name;
    `);

    await queryRunner.query(`DROP TABLE IF EXISTS hr_roles CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS departments CASCADE;`);
    await queryRunner.query(`DROP SEQUENCE IF EXISTS emp_code_seq;`);
  }
}
