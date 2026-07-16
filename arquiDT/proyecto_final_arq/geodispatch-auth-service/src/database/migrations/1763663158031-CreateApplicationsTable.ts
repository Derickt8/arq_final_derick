import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateApplicationsTable1763663158031
  implements MigrationInterface
{
  private readonly logger = new Logger('CreateApplicationsTable1763663158031');

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

    const res: Array<{ exists: boolean }> = await queryRunner.query(
      `SELECT to_regclass('security."applications"') IS NOT NULL AS exists;`,
    );
    const exists = Boolean(res?.[0]?.exists);

    if (exists) {
      this.logger.log(
        `La tabla "security.applications" ya existe. No se crea nuevamente.`,
      );
      return;
    }

    // 3) Crear tabla con los campos del segundo proyecto + idCompany
    await queryRunner.query(`
      CREATE TABLE security."applications"
      (
        "id"            uuid          NOT NULL DEFAULT uuid_generate_v4(),
        "idCompany"     uuid          NOT NULL, -- FK añadida
        "name"          varchar(255)  NOT NULL,
        "alias"         varchar(50) NOT NULL,
        "description"   text          NOT NULL,
        "settings"      jsonb         NOT NULL DEFAULT '{}'::jsonb,
        "status"        varchar(1)    NOT NULL DEFAULT 'A',
        "createdAt"     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt"     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "bse_css_pk_apli_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      ALTER TABLE security."applications"
        ADD CONSTRAINT "bse_css_fk_apli_empr"
          FOREIGN KEY ("idCompany")
            REFERENCES security."company" ("id")
            ON UPDATE CASCADE
            ON DELETE RESTRICT;
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_apli_name"
        ON security."applications" ("name");
    `);

    this.logger.log(
      `Tabla security.applications creada con campos actualizados y relación idCompany.`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE security."applications"
      DROP CONSTRAINT IF EXISTS "bse_css_fk_apli_empr";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS security."applications";
    `);

    this.logger.log(`Tabla security.applications eliminada.`);
  }
}
