import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddDepartmentIdToCompanyRoles1764232900000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add department_id column (nullable initially for existing records)
    await queryRunner.addColumn(
      'company_roles',
      new TableColumn({
        name: 'department_id',
        type: 'integer',
        isNullable: true,
      }),
    );

    // Add foreign key constraint
    await queryRunner.createForeignKey(
      'company_roles',
      new TableForeignKey({
        columnNames: ['department_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'departments',
        onDelete: 'CASCADE',
      }),
    );

    // Drop the old unique constraint on (company_id, name)
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_company_roles_company_id_name";
    `);

    // Create new unique constraint on (company_id, department_id, name)
    // This allows same role name in different departments
    await queryRunner.createIndex(
      'company_roles',
      new TableIndex({
        name: 'IDX_company_roles_company_dept_name',
        columnNames: ['company_id', 'department_id', 'name'],
        isUnique: true,
        where: 'department_id IS NOT NULL',
      }),
    );

    // Add index on department_id for faster queries
    await queryRunner.createIndex(
      'company_roles',
      new TableIndex({
        name: 'IDX_company_roles_department_id',
        columnNames: ['department_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('company_roles', 'IDX_company_roles_department_id');
    await queryRunner.dropIndex('company_roles', 'IDX_company_roles_company_dept_name');

    // Recreate old unique constraint
    await queryRunner.createIndex(
      'company_roles',
      new TableIndex({
        name: 'IDX_company_roles_company_id_name',
        columnNames: ['company_id', 'name'],
        isUnique: true,
      }),
    );

    // Drop foreign key
    const table = await queryRunner.getTable('company_roles');
    const foreignKey = table?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('department_id') !== -1,
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('company_roles', foreignKey);
    }

    // Drop column
    await queryRunner.dropColumn('company_roles', 'department_id');
  }
}
