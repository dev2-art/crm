import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateCompaniesTable1763030600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'companies',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '100',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'logo_url',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'primary_contact_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'primary_email',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'varchar',
            length: '20',
            default: "'active'",
            isNullable: false,
          },
          {
            name: 'plan_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'entitlements_version',
            type: 'integer',
            default: 1,
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'companies',
      new TableIndex({
        name: 'IDX_companies_slug',
        columnNames: ['slug'],
      }),
    );

    await queryRunner.createIndex(
      'companies',
      new TableIndex({
        name: 'IDX_companies_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.query(`
      INSERT INTO companies (name, slug, status, primary_contact_name, primary_email, entitlements_version)
      VALUES ('Default Company', 'default', 'active', 'System Administrator', 'admin@tripandevent.com', 1)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('companies');
  }
}
