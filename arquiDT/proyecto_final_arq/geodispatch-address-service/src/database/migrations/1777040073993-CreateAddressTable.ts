import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateAddressTable1777040073993 implements MigrationInterface {
    private readonly logger = new Logger('CreateAddressTable1777040073993');

    private readonly schema = 'addresses';
    private readonly securitySchema = 'security';
    private readonly table = 'address';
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
                  "idUser" uuid NOT NULL,
                  "address" varchar(500) NOT NULL,
                  "addressAs" varchar(50),
                  "landmark" varchar(300),
                  "locality" varchar(150),
                  "latitude" numeric(12, 8),
                  "longitude" numeric(12, 8),
                  "isDefault" boolean NOT NULL DEFAULT false,
                  "status" varchar(1) NOT NULL DEFAULT 'A',
                  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  
                  CONSTRAINT "address_pk_id" PRIMARY KEY ("id"),
                  CONSTRAINT "address_fk_user" FOREIGN KEY ("idUser") 
                    REFERENCES "${this.securitySchema}"."${this.securityUserTable}" ("id") ON DELETE CASCADE
                );
            `);
        } else {
            this.logger.log(`La tabla "${this.schema}"."${this.table}" ya existe. Se omite.`);
        }

        await queryRunner.query(`
          CREATE INDEX IF NOT EXISTS "address_idx_user_id" ON "${this.schema}"."${this.table}" ("idUser");
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "${this.schema}"."${this.table}" CASCADE;`);
        await queryRunner.query(`DROP SCHEMA IF EXISTS "${this.schema}" CASCADE;`);
    }
}
