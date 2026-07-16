import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateOrdersTable1777040073993 implements MigrationInterface {
    private readonly logger = new Logger('CreateOrdersTable1777040073993');

    private readonly schema = 'orders';
    private readonly securitySchema = 'security';
    private readonly table = 'orders';
    private readonly securityUserTable = 'users';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${this.schema}";`);

        const result: Array<{ exists: boolean }> = await queryRunner.query(`
          SELECT to_regclass('"${this.schema}"."${this.table}"') IS NOT NULL AS exists;
        `);

        if (!Boolean(result?.[0]?.exists)) {
            await queryRunner.query(`
                CREATE TABLE "${this.schema}"."${this.table}" (
                  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
                  "customerId" uuid NOT NULL,
                  "addressId" uuid NOT NULL,
                  "status" varchar(50) NOT NULL DEFAULT 'PENDING',
                  "driverName" varchar(150),
                  "latitude" numeric(12, 8),
                  "longitude" numeric(12, 8),
                  "totalPrice" numeric(10, 2) NOT NULL,
                  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  
                  CONSTRAINT "orders_pk_id" PRIMARY KEY ("id"),
                  CONSTRAINT "orders_fk_customer" FOREIGN KEY ("customerId") 
                    REFERENCES "${this.securitySchema}"."${this.securityUserTable}" ("id") ON DELETE CASCADE
                );
            `);
        } else {
            this.logger.log(`La tabla "${this.schema}"."${this.table}" ya existe. Se omite.`);
        }

        await queryRunner.query(`
          CREATE INDEX IF NOT EXISTS "orders_idx_customer_id" ON "${this.schema}"."${this.table}" ("customerId");
        `);
        await queryRunner.query(`
          CREATE INDEX IF NOT EXISTS "orders_idx_status" ON "${this.schema}"."${this.table}" ("status");
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "${this.schema}"."${this.table}" CASCADE;`);
        await queryRunner.query(`DROP SCHEMA IF EXISTS "${this.schema}" CASCADE;`);
    }
}
