import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyIdToHRRoles1763981945000 implements MigrationInterface {
  name = 'AddCompanyIdToHRRoles1763981945000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "hr_roles" 
      ADD COLUMN IF NOT EXISTS "company_id" integer
    `);

    await queryRunner.query(`
      UPDATE "hr_roles" 
      SET "company_id" = (SELECT id FROM companies ORDER BY id ASC LIMIT 1)
      WHERE "company_id" IS NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "hr_roles" 
      ALTER COLUMN "company_id" SET NOT NULL
    `);

    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'fk_hr_roles_company'
        ) THEN
          ALTER TABLE "hr_roles" 
          ADD CONSTRAINT "fk_hr_roles_company" 
          FOREIGN KEY ("company_id") 
          REFERENCES "companies"("id") 
          ON DELETE CASCADE;
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_hr_roles_company_id" 
      ON "hr_roles" ("company_id")
    `);

    await queryRunner.query(`
      ALTER TABLE "hr_roles" DROP CONSTRAINT IF EXISTS "hr_roles_code_key"
    `);
    
    await queryRunner.query(`
      DROP INDEX IF EXISTS "hr_roles_code_key"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_hr_roles_code_company" 
      ON "hr_roles" ("code", "company_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_hr_roles_code_company"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "hr_roles_code_key" 
      ON "hr_roles" ("code")
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_hr_roles_company_id"
    `);

    await queryRunner.query(`
      ALTER TABLE "hr_roles" 
      DROP CONSTRAINT IF EXISTS "fk_hr_roles_company"
    `);

    await queryRunner.query(`
      ALTER TABLE "hr_roles" 
      DROP COLUMN "company_id"
    `);
  }
}
