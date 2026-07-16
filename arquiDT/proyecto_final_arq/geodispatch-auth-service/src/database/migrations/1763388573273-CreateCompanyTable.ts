import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateCompanyTable1763388573273 implements MigrationInterface {
  private readonly logger = new Logger('CreateCompanyTable1763388573273');

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

    const res: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."company"') IS NOT NULL AS exists;
    `);

    const exists = Boolean(res?.[0]?.exists);
    if (exists) {
      this.logger.log(
        `La tabla "security.company" ya existe. No se crea nuevamente.`,
      );
      return;
    }

    await queryRunner.query(`
      CREATE TABLE security."company"
      (
        "id"             uuid           NOT NULL DEFAULT uuid_generate_v4(),
        "businessName"   varchar(255)   NOT NULL,
        "identification" varchar(255)   NOT NULL,
        "address"        varchar(255)   NOT NULL,
        "mobile"         varchar(50),
        "phone"          varchar(50),
        "mail"           varchar(255)   NOT NULL,
        "web"            varchar(255),
        "facebook"       varchar(255),
        "instagram"      varchar(255),
        "twitter"        varchar(255),
        "pathLogo"       varchar(255),  
        "status"         varchar(1)     NOT NULL DEFAULT 'A',
        "createdAt"      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt"      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "bse_css_pk_empr_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_empr_identificacion"
        ON security."company" ("identification");
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_empr_email"
        ON security."company" ("mail");
    `);

    this.logger.log(
      `La tabla security.company fue creada incluyendo el campo pathLogo.`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS security."css_idx_empr_email";`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS security."css_idx_empr_identificacion";`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS security."company";`,
    );

    this.logger.log(`La tabla security.company fue eliminada.`);
  }
}
