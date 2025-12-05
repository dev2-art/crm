import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddTenantAdminToCompanies1763982000000
  implements MigrationInterface
{
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'companies',
      new TableColumn({
        name: 'tenant_admin_id',
        type: 'int',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      'companies',
      new TableForeignKey({
        columnNames: ['tenant_admin_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('companies');
    const foreignKey = table?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('tenant_admin_id') !== -1,
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('companies', foreignKey);
    }

    await queryRunner.dropColumn('companies', 'tenant_admin_id');
  }
}
