import 'reflect-metadata';
import { config as dotenvConfig } from 'dotenv';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';

const logger = new Logger('TYPEORM TESTING');

const file = `config/testing/.env.testing.${process.env.ENVIRONMENT}`;

dotenvConfig({ path: file });

logger.log(`🧪 Using testing environment file: ${file}`);

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  username: process.env.POSTGRES_USERNAME,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  schema: process.env.POSTGRES_SCHEMA,
  entities: ['src/common/schemas/*.schema{.ts,.js}'],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  synchronize: true,
  logging: false,
});
