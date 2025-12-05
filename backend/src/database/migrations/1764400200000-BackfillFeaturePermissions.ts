import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillFeaturePermissions1764400200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {

    await queryRunner.query(`
      INSERT INTO role_feature_permissions (company_role_id, feature_key, allow)
      SELECT DISTINCT
        rpn.company_role_id,
        cf.feature_key,
        true
      FROM role_permissions_new rpn
      INNER JOIN company_roles cr ON cr.id = rpn.company_role_id
      INNER JOIN features f ON f.module_key = rpn.module_key
      INNER JOIN company_features cf ON cf.feature_key = f.key AND cf.company_id = cr.company_id
      WHERE rpn.action = 'view'
        AND rpn.allow = true
        AND cf.enabled = true
      ON CONFLICT (company_role_id, feature_key) DO NOTHING
    `);

    console.log('[MIGRATION] Backfilled feature permissions from existing module view permissions');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM role_feature_permissions`);
  }
}
