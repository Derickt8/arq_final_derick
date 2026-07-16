import {Logger} from '@nestjs/common';
import {MigrationInterface, QueryRunner} from 'typeorm';

export class CreatemodulesTable1765202932350
    implements MigrationInterface {
    private readonly logger = new Logger(
        'CreatemodulesTable1765202932350',
    );

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";
    `);

        await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS "security";
    `);

        /// VALIDAR TABLA
        const tableExists: Array<{ exists: boolean }> =
            await queryRunner.query(`
        SELECT to_regclass('security."modules"') IS NOT NULL AS exists;
      `);

        if (tableExists?.[0]?.exists) {
            this.logger.log(
                'La tabla security.modules ya existe.',
            );
            return;
        }

        /// ELIMINAR CONSTRAINT HUÉRFANO SI EXISTE
        await queryRunner.query(`
      DO $$
      BEGIN
          IF EXISTS (
              SELECT 1
              FROM pg_constraint
              WHERE conname = 'bse_css_pk_modu_id'
          ) THEN
              ALTER TABLE IF EXISTS security."modules"
              DROP CONSTRAINT IF EXISTS "bse_css_pk_modu_id";
          END IF;
      END $$;
    `);

        /// CREAR TABLA
        await queryRunner.query(`
            CREATE TABLE security."modules"
            (
                "id"            uuid         NOT NULL DEFAULT gen_random_uuid(),

                "idApplication" uuid         NOT NULL,

                "name"          varchar(255) NOT NULL,

                "alias"         varchar(255) NOT NULL,

                "description"   text NULL,

                "status"        varchar(1)   NOT NULL DEFAULT 'A',

                "isRegistered"  boolean NULL DEFAULT true,

                "createdAt"     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

                "updatedAt"     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "bse_css_pk_modu_id"
                    PRIMARY KEY ("id"),

                CONSTRAINT "bse_css_fk_modu_app_id"
                    FOREIGN KEY ("idApplication")
                        REFERENCES security."applications" ("id")
                        ON DELETE CASCADE
                        ON UPDATE CASCADE
            );
        `);

        /// INDEXES
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_modu_id_app"
                ON security."modules" ("idApplication");
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_modu_id_app_alias"
                ON security."modules" ("idApplication", "alias");
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_modu_id_app_name"
                ON security."modules" ("idApplication", "name");
        `);

        this.logger.log(
            'Tabla security.modules creada correctamente.',
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DROP TABLE IF EXISTS security."modules";
        `);

        this.logger.log(
            'Tabla security.modules eliminada.',
        );
    }
}