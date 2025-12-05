import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateUserManagementEnhancements1763041000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'user_module_exceptions',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'module_key',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'enabled',
            type: 'boolean',
            default: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'user_module_exceptions',
      new TableIndex({
        name: 'UQ_user_module_exceptions_user_module',
        columnNames: ['user_id', 'module_key'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'user_module_exceptions',
      new TableIndex({
        name: 'IDX_user_module_exceptions_user',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'user_module_exceptions',
      new TableForeignKey({
        name: 'FK_user_module_exceptions_user',
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'user_module_exceptions',
      new TableForeignKey({
        name: 'FK_user_module_exceptions_module',
        columnNames: ['module_key'],
        referencedTableName: 'modules',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'user_feature_exceptions',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'user_id',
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
            name: 'enabled',
            type: 'boolean',
            default: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'user_feature_exceptions',
      new TableIndex({
        name: 'UQ_user_feature_exceptions_user_feature',
        columnNames: ['user_id', 'feature_key'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'user_feature_exceptions',
      new TableIndex({
        name: 'IDX_user_feature_exceptions_user',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'user_feature_exceptions',
      new TableForeignKey({
        name: 'FK_user_feature_exceptions_user',
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'user_feature_exceptions',
      new TableForeignKey({
        name: 'FK_user_feature_exceptions_feature',
        columnNames: ['feature_key'],
        referencedTableName: 'features',
        referencedColumnNames: ['key'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.query(`
      ALTER TABLE users ADD COLUMN is_tenant_admin BOOLEAN DEFAULT false
    `);

    await queryRunner.query(`
      ALTER TABLE users ADD COLUMN is_temporary_password BOOLEAN DEFAULT false
    `);

    await queryRunner.query(`
      ALTER TABLE users ADD COLUMN password_reset_token VARCHAR(255) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE users ADD COLUMN password_reset_expires TIMESTAMP NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE users DROP COLUMN password_reset_expires`,
    );
    await queryRunner.query(
      `ALTER TABLE users DROP COLUMN password_reset_token`,
    );
    await queryRunner.query(
      `ALTER TABLE users DROP COLUMN is_temporary_password`,
    );
    await queryRunner.query(`ALTER TABLE users DROP COLUMN is_tenant_admin`);
    await queryRunner.dropTable('user_feature_exceptions');
    await queryRunner.dropTable('user_module_exceptions');
  }
}
