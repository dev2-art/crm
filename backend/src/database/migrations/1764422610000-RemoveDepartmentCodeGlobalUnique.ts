import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveDepartmentCodeGlobalUnique1764422610000
  implements MigrationInterface
{
  name = 'RemoveDepartmentCodeGlobalUnique1764422610000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "departments" DROP CONSTRAINT IF EXISTS "departments_code_key"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "departments" ADD CONSTRAINT "departments_code_key" UNIQUE ("code")`,
    );
  }
}
