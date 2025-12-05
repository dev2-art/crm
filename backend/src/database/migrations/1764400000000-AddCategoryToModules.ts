import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoryToModules1764400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE modules 
      ADD COLUMN category VARCHAR(20) NOT NULL DEFAULT 'crm' 
      CHECK (category IN ('crm', 'enhanced', 'ai'))
    `);

    await queryRunner.query(`
      UPDATE modules 
      SET category = 'crm' 
      WHERE key IN (
        'leads', 'quotes', 'vendors', 'activities', 'hr', 'team', 
        'marketing', 'operations', 'customer', 'documents', 
        'communication', 'system'
      )
    `);

    await queryRunner.query(`
      UPDATE modules 
      SET category = 'enhanced' 
      WHERE key IN ('finance', 'hr_payroll')
    `);

    await queryRunner.query(`
      UPDATE modules 
      SET category = 'ai' 
      WHERE key IN ('analytics')
    `);

    await queryRunner.query(`
      CREATE INDEX idx_modules_category_order ON modules(category, display_order)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_modules_category_order`);
    await queryRunner.query(`ALTER TABLE modules DROP COLUMN IF EXISTS category`);
  }
}
