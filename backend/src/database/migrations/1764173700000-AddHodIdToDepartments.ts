import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddHodIdToDepartments1764173700000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE departments 
      ADD COLUMN IF NOT EXISTS hod_id integer;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_departments_hod_id 
      ON departments(hod_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_departments_hod_id;
    `);

    await queryRunner.query(`
      ALTER TABLE departments 
      DROP COLUMN IF EXISTS hod_id;
    `);
  }
}
