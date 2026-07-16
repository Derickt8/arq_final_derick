import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMenusTable1765203097691 implements MigrationInterface {
  private readonly logger = new Logger('CreateMenusTable1765203097691');

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Asegura extensión para UUID
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

    // Asegura que el esquema security exista
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

    // Verifica si la tabla ya existe
    const res: Array<{ exists: boolean }> = await queryRunner.query(`
          SELECT to_regclass('security."menu"') IS NOT NULL AS exists;
        `);
    const exists = Boolean(res?.[0]?.exists);

    if (exists) {
      this.logger.log(
        'La tabla "security.menu" ya existe. No se creará nuevamente.',
      );
      return;
    }

    await queryRunner.query(`
      CREATE TABLE security."menu"
      (
        "id"             uuid          NOT NULL DEFAULT gen_random_uuid(),
        "idModule"       uuid          NOT NULL, -- Antes: modulo_id
        "idParentMenu"   uuid          NULL,     -- Antes: menu_padre_id
        "label"          varchar(255)  NOT NULL, -- Antes: etiqueta
        "alias"          varchar(255)  NOT NULL,
        "status"         varchar(1)     NOT NULL DEFAULT 'A',
        "isRegistered"   boolean       NULL DEFAULT true,
        "createdAt"      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt"      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "bse_css_pk_menu_id" PRIMARY KEY ("id")
      );
    `);

    // Foreign key hacia security.module (usando el ID en inglés)
    await queryRunner.query(`
      ALTER TABLE security."menu"
        ADD CONSTRAINT "bse_css_fk_men_modu"
          FOREIGN KEY ("idModule")
            REFERENCES security."modules" ("id")
            ON DELETE CASCADE;
    `);

    // Self Foreign key para menús anidados (recursivo)
    await queryRunner.query(`
      ALTER TABLE security."menu"
        ADD CONSTRAINT "bse_css_fk_men_menu"
          FOREIGN KEY ("idParentMenu")
            REFERENCES security."menu" ("id")
            ON DELETE CASCADE;
    `);

    this.logger.log(
      'La tabla security.menu fue creada correctamente con nombres en inglés.',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE security."menu"
      DROP CONSTRAINT IF EXISTS "bse_css_fk_men_menu";
    `);

    await queryRunner.query(`
      ALTER TABLE security."menu"
      DROP CONSTRAINT IF EXISTS "bse_css_fk_men_modu";
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS security."menu";
    `);

    this.logger.log(
      'La tabla security.menu fue eliminada correctamente.',
    );
  }
}
