import { DataSource } from 'typeorm';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'crm_db',
  entities: [
    path.join(__dirname, 'database/entities/**/*.entity{.ts,.js}'),
    path.join(__dirname, 'modules/**/entities/*.entity{.ts,.js}'),
  ],
  migrations: [path.join(__dirname, 'database/migrations/**/*{.ts,.js}')],
  synchronize: false,
  logging: false,
  ssl: false,
});
