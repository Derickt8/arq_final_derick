import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreatePermissionsTable1765549586595 implements MigrationInterface {
  private readonly logger = new Logger('CreatePermissionsTable1765549586595');

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

    const res: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."permissions"') IS NOT NULL AS exists;
    `);

    if (Boolean(res?.[0]?.exists)) {
      this.logger.log(
        `La tabla "security.permissions" ya existe. No se crea nuevamente.`,
      );
      return;
    }

    await queryRunner.query(`
      CREATE TABLE security."permissions"
      (
        "id"            uuid              NOT NULL DEFAULT uuid_generate_v4(),
        "name"          varchar(255)      NOT NULL,
        "description"   text              NOT NULL,
        "module"        varchar(255)      NOT NULL,
        "action"        text[]            NOT NULL,
        "idRole"        uuid              NOT NULL,
        "createdAt"     TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt"     TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "status"        varchar(1)        NOT NULL DEFAULT 'A',
        "type"          varchar(255)      NOT NULL,
        CONSTRAINT "bse_css_pk_perm_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "css_idx_perm_role_id"
        ON security."permissions" ("idRole");
    `);

    await queryRunner.query(`
      ALTER TABLE security."permissions"
        ADD CONSTRAINT "bse_css_fk_perm_rol"
          FOREIGN KEY ("idRole")
            REFERENCES security."roles" ("id")
            ON DELETE CASCADE;
    `);

    this.logger.log(
      'La tabla security.permissions fue creada correctamente con los campos de la imagen.',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE security."permissions"
      DROP CONSTRAINT IF EXISTS "bse_css_fk_perm_rol";
    `);

    await queryRunner.query(
      `DROP INDEX IF EXISTS security."css_idx_perm_role_id";`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS security."permissions";`,
    );

    this.logger.log(
      'La tabla security.permissions fue eliminada correctamente.',
    );
  }
}
