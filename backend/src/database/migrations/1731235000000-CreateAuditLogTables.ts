import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditLogTables1731235000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create role_permission_audit_logs table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "role_permission_audit_logs" (
        "id" SERIAL PRIMARY KEY,
        "role" VARCHAR(50) NOT NULL,
        "changedBy" VARCHAR(255) NOT NULL,
        "changedByName" VARCHAR(255) NOT NULL,
        "action" VARCHAR(50) NOT NULL,
        "previousPermissions" JSONB,
        "newPermissions" JSONB NOT NULL,
        "changedModules" JSONB,
        "summary" TEXT,
        "created_at" TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Create index on role and created_at for faster queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_role" ON "role_permission_audit_logs" ("role");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_created_at" ON "role_permission_audit_logs" ("created_at");
    `);

    // Create role_permission_versions table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "role_permission_versions" (
        "id" SERIAL PRIMARY KEY,
        "role" VARCHAR(50) NOT NULL,
        "versionNumber" INTEGER NOT NULL,
        "modules" JSONB NOT NULL,
        "dashboard" JSONB NOT NULL,
        "createdBy" VARCHAR(255) NOT NULL,
        "createdByName" VARCHAR(255) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Create index on role for faster queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_versions_role" ON "role_permission_versions" ("role");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_versions_role_version" ON "role_permission_versions" ("role", "versionNumber");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "role_permission_versions"`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS "role_permission_audit_logs"`,
    );
  }
}
