import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddHrRoleIdToCompanyRoles1764165200000
  implements MigrationInterface
{
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'company_roles',
      new TableColumn({
        name: 'hr_role_id',
        type: 'int',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      'company_roles',
      new TableForeignKey({
        columnNames: ['hr_role_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'hr_roles',
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.createIndex(
      'company_roles',
      new TableIndex({
        name: 'IDX_company_roles_company_hr_role',
        columnNames: ['company_id', 'hr_role_id'],
        isUnique: true,
        where: 'hr_role_id IS NOT NULL',
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex(
      'company_roles',
      'IDX_company_roles_company_hr_role',
    );

    const table = await queryRunner.getTable('company_roles');
    const foreignKey = table?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('hr_role_id') !== -1,
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('company_roles', foreignKey);
    }

    await queryRunner.dropColumn('company_roles', 'hr_role_id');
  }
}
