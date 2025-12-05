import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillCompanyRolesFromHrRoles1764165201000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO company_roles (company_id, hr_role_id, name, description, is_locked, permissions_version, created_at, updated_at)
      SELECT 
        hr.company_id,
        hr.id AS hr_role_id,
        CASE 
          -- Check if name already exists for this company
          WHEN EXISTS (
            SELECT 1 FROM company_roles cr2 
            WHERE cr2.company_id = hr.company_id 
            AND cr2.name = hr.name
          ) THEN hr.name || ' (HR)'
          ELSE hr.name
        END AS name,
        NULL AS description,
        false AS is_locked,
        1 AS permissions_version,
        hr.created_at,
        hr.updated_at
      FROM hr_roles hr
      WHERE hr.is_active = true
        AND NOT EXISTS (
          SELECT 1 FROM company_roles cr
          WHERE cr.hr_role_id = hr.id
        )
      ORDER BY hr.company_id, hr.id;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM company_roles
      WHERE hr_role_id IS NOT NULL;
    `);
  }
}
