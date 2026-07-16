import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateRolesTable1765549102860 implements MigrationInterface {
  private readonly logger = new Logger('CreateRolesTable1765549102860');

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

    const result: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."roles"') IS NOT NULL AS exists;
    `);

    if (Boolean(result?.[0]?.exists)) {
      this.logger.log(
        `La tabla "security.roles" ya existe. No se crea nuevamente.`,
      );
      return;
    }

    await queryRunner.query(`
      CREATE TABLE security."roles" (
                  "id"             uuid           NOT NULL DEFAULT uuid_generate_v4(),
                  "idApplication"  uuid           NOT NULL,
                  "name"           varchar(255)   NOT NULL,
                  "description"    text           NOT NULL,
                  "status"         varchar(1)     NOT NULL DEFAULT 'A',
                  "createdAt"      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  "updatedAt"      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  CONSTRAINT "bse_css_pk_rol_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      ALTER TABLE security."roles"
        ADD CONSTRAINT "bse_css_fk_rol_app"
          FOREIGN KEY ("idApplication")
            REFERENCES security."applications" ("id")
            ON DELETE CASCADE;
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_rol_name"
        ON security."roles" ("name");
    `);

    this.logger.log(
      'La tabla security.roles fue creada correctamente con los campos en inglés.',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE security."roles"
      DROP CONSTRAINT IF EXISTS "bse_css_fk_rol_app";
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS security."css_idx_rol_name";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS security."roles";
    `);

    this.logger.log('La tabla security.roles fue eliminada.');
  }
}
