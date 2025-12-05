import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateRoleFeaturePermissions1764400100000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'role_feature_permissions',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'company_role_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'feature_key',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'allow',
            type: 'boolean',
            default: true,
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'role_feature_permissions',
      new TableIndex({
        name: 'UQ_role_feature_permissions_role_feature',
        columnNames: ['company_role_id', 'feature_key'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'role_feature_permissions',
      new TableIndex({
        name: 'IDX_role_feature_permissions_role',
        columnNames: ['company_role_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'role_feature_permissions',
      new TableForeignKey({
        name: 'FK_role_feature_permissions_company_role',
        columnNames: ['company_role_id'],
        referencedTableName: 'company_roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'role_feature_permissions',
      new TableForeignKey({
        name: 'FK_role_feature_permissions_feature',
        columnNames: ['feature_key'],
        referencedTableName: 'features',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('role_feature_permissions');
  }
}
