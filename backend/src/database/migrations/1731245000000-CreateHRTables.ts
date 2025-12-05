import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateHRTables1731245000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employee_master (
        id SERIAL PRIMARY KEY,
        emp_code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        department VARCHAR(100) NOT NULL,
        designation VARCHAR(100) NOT NULL,
        hire_date DATE NOT NULL,
        salary DECIMAL(12,2) NOT NULL,
        status VARCHAR(20) DEFAULT 'permanent' CHECK (status IN ('permanent', 'contract', 'probation', 'inactive')),
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_employee_email ON employee_master(email);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_employee_emp_code ON employee_master(emp_code);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_employee_department ON employee_master(department);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_employee_status ON employee_master(status);`,
    );

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS leave_requests (
        id SERIAL PRIMARY KEY,
        emp_id INTEGER NOT NULL REFERENCES employee_master(id) ON DELETE CASCADE,
        leave_type VARCHAR(20) NOT NULL CHECK (leave_type IN ('casual', 'sick', 'privilege', 'other')),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        days INTEGER NOT NULL,
        reason TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
        approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        approved_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_leave_status ON leave_requests(status);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_leave_emp_start ON leave_requests(emp_id, start_date);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_leave_start_date ON leave_requests(start_date);`,
    );

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS attendance_logs (
        id SERIAL PRIMARY KEY,
        emp_id INTEGER NOT NULL REFERENCES employee_master(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        check_in TIME,
        check_out TIME,
        status VARCHAR(20) DEFAULT 'present' CHECK (status IN ('present', 'late', 'absent')),
        source VARCHAR(50),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(emp_id, date)
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_logs(date);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance_logs(status);`,
    );

    await queryRunner.query(`
      INSERT INTO employee_master (emp_code, name, email, department, designation, hire_date, salary, status)
      VALUES
        ('EMP0001', 'Rajesh Kumar', 'rajesh@tripandevent.com', 'Sales', 'Sales Executive', '2023-01-15', 35000, 'permanent'),
        ('EMP0002', 'Priya Sharma', 'priya@tripandevent.com', 'Operations', 'Operations Manager', '2022-06-10', 55000, 'permanent'),
        ('EMP0003', 'Amit Patel', 'amit@tripandevent.com', 'Finance', 'Finance Executive', '2023-03-20', 40000, 'permanent'),
        ('EMP0004', 'Sneha Singh', 'sneha@tripandevent.com', 'HR', 'HR Executive', '2023-08-01', 38000, 'permanent'),
        ('EMP0005', 'Vikram Gupta', 'vikram@tripandevent.com', 'Marketing', 'Marketing Executive', '2024-01-10', 42000, 'permanent')
      ON CONFLICT (emp_code) DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO leave_requests (emp_id, leave_type, start_date, end_date, days, reason, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0001'),
        'casual',
        CURRENT_DATE + INTERVAL '10 days',
        CURRENT_DATE + INTERVAL '11 days',
        2,
        'Personal work',
        'pending'
      WHERE NOT EXISTS (SELECT 1 FROM leave_requests WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0001') LIMIT 1);
    `);

    await queryRunner.query(`
      INSERT INTO leave_requests (emp_id, leave_type, start_date, end_date, days, reason, status, approved_at)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0002'),
        'sick',
        CURRENT_DATE - INTERVAL '1 day',
        CURRENT_DATE - INTERVAL '1 day',
        1,
        'Fever',
        'approved',
        CURRENT_DATE - INTERVAL '1 day'
      WHERE NOT EXISTS (SELECT 1 FROM leave_requests WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0002') LIMIT 1);
    `);

    await queryRunner.query(`
      INSERT INTO leave_requests (emp_id, leave_type, start_date, end_date, days, reason, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0003'),
        'privilege',
        CURRENT_DATE + INTERVAL '15 days',
        CURRENT_DATE + INTERVAL '17 days',
        3,
        'Family function',
        'pending'
      WHERE NOT EXISTS (SELECT 1 FROM leave_requests WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0003') LIMIT 1);
    `);

    await queryRunner.query(`
      INSERT INTO attendance_logs (emp_id, date, check_in, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0001'),
        CURRENT_DATE,
        '09:15:00',
        'present'
      WHERE NOT EXISTS (SELECT 1 FROM attendance_logs WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0001') AND date = CURRENT_DATE);
    `);

    await queryRunner.query(`
      INSERT INTO attendance_logs (emp_id, date, check_in, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0002'),
        CURRENT_DATE,
        '09:00:00',
        'present'
      WHERE NOT EXISTS (SELECT 1 FROM attendance_logs WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0002') AND date = CURRENT_DATE);
    `);

    await queryRunner.query(`
      INSERT INTO attendance_logs (emp_id, date, check_in, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0003'),
        CURRENT_DATE,
        '09:30:00',
        'late'
      WHERE NOT EXISTS (SELECT 1 FROM attendance_logs WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0003') AND date = CURRENT_DATE);
    `);

    await queryRunner.query(`
      INSERT INTO attendance_logs (emp_id, date, check_in, status)
      SELECT 
        (SELECT id FROM employee_master WHERE emp_code = 'EMP0004'),
        CURRENT_DATE,
        '09:05:00',
        'present'
      WHERE NOT EXISTS (SELECT 1 FROM attendance_logs WHERE emp_id = (SELECT id FROM employee_master WHERE emp_code = 'EMP0004') AND date = CURRENT_DATE);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS attendance_logs CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS leave_requests CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS employee_master CASCADE;`);
  }
}
