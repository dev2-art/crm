import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateAuditLogs1763031000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasOldAuditLogs = await queryRunner.hasTable('audit_logs');
    if (hasOldAuditLogs) {
      await queryRunner.renameTable('audit_logs', 'audit_logs_old');
    }

    await queryRunner.createTable(
      new Table({
        name: 'audit_logs',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'scope',
            type: 'varchar',
            length: '20',
            isNullable: false,
          },
          {
            name: 'actor_user_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'actor_company_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'action',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'resource_type',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'resource_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'meta',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'ip_address',
            type: 'varchar',
            length: '45',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_scope" ON "audit_logs" ("scope")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_actor_user" ON "audit_logs" ("actor_user_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_actor_company" ON "audit_logs" ("actor_company_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_action" ON "audit_logs" ("action")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_created_at" ON "audit_logs" ("created_at")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_resource" ON "audit_logs" ("resource_type", "resource_id")
    `);

    await queryRunner.query(`
      INSERT INTO audit_logs (scope, actor_user_id, action, resource_type, resource_id, meta)
      VALUES (
        'system',
        (SELECT id FROM users WHERE is_system_owner = true LIMIT 1),
        'company.create',
        'company',
        1,
        '{"name": "Default Company", "slug": "default", "status": "active"}'::jsonb
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('audit_logs');
  }
}
