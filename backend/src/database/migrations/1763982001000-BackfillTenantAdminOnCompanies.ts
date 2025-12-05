import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillTenantAdminOnCompanies1763982001000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE companies c
      SET tenant_admin_id = s.user_id
      FROM (
        SELECT DISTINCT ON (company_id) 
          id AS user_id, 
          company_id
        FROM users
        WHERE is_tenant_admin = true 
          AND password IS NOT NULL
          AND is_active = true
        ORDER BY company_id, created_at ASC, id ASC
      ) s
      WHERE c.id = s.company_id
        AND c.tenant_admin_id IS NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE companies
      SET tenant_admin_id = NULL
      WHERE tenant_admin_id IS NOT NULL;
    `);
  }
}
