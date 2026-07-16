/* customer.address / customer.address */
import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateAddressTable1776270336604 implements MigrationInterface {
    private readonly logger = new Logger('CreateAddressTable1776270336604');

    private readonly schema = 'customer';
    private readonly securitySchema = 'security';

    private readonly table = 'address';
    private readonly securityUserTable = 'users';

    private readonly primaryKeyColumn = 'id';
    private readonly primaryKeyConstraint = 'customer_pk_address_id';

    private readonly userIdColumn = 'idUser';
    private readonly fkUserConstraint = 'customer_fk_address_user';

    private readonly indexUser = 'customer_idx_address_id_user';
    private readonly indexDefault = 'customer_idx_address_user_default';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${this.schema}";`);

        const result: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('"${this.schema}"."${this.table}"') IS NOT NULL AS exists;
    `);

        if (!Boolean(result?.[0]?.exists)) {
            await queryRunner.query(`
        CREATE TABLE "${this.schema}"."${this.table}" (
          "${this.primaryKeyColumn}" uuid NOT NULL DEFAULT gen_random_uuid(),
          "${this.userIdColumn}" uuid NOT NULL,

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

          CONSTRAINT "${this.primaryKeyConstraint}"
            PRIMARY KEY ("${this.primaryKeyColumn}"),

          CONSTRAINT "${this.fkUserConstraint}"
            FOREIGN KEY ("${this.userIdColumn}")
            REFERENCES "${this.securitySchema}"."${this.securityUserTable}" ("id")
            ON DELETE CASCADE
        );
      `);
        } else {
            this.logger.log(
                `La tabla "${this.schema}"."${this.table}" ya existe. Se omite CREATE TABLE.`,
            );
        }

        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "${this.indexUser}"
      ON "${this.schema}"."${this.table}" ("${this.userIdColumn}");
    `);

        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "${this.indexDefault}"
      ON "${this.schema}"."${this.table}" ("${this.userIdColumn}", "isDefault");
    `);

        await queryRunner.query(`
      COMMENT ON TABLE "${this.schema}"."${this.table}"
      IS 'Tabla de direcciones registradas por los usuarios clientes.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."${this.primaryKeyColumn}"
      IS 'Clave primaria UUID de la dirección.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."${this.userIdColumn}"
      IS 'Identificador del usuario propietario de la dirección. Referencia a security.users.id.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."address"
      IS 'Dirección completa registrada por el usuario.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."addressAs"
      IS 'Alias de la dirección, por ejemplo Home, Work u otro.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."landmark"
      IS 'Referencia adicional de ubicación.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."locality"
      IS 'Localidad, sector o ciudad de referencia.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."latitude"
      IS 'Latitud geográfica de la dirección.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."longitude"
      IS 'Longitud geográfica de la dirección.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."isDefault"
      IS 'Indica si la dirección es la dirección principal o predeterminada del usuario.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."status"
      IS 'Estado lógico del registro. A: Activo, I: Inactivo.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."createdAt"
      IS 'Fecha y hora de creación del registro.';
    `);

        await queryRunner.query(`
      COMMENT ON COLUMN "${this.schema}"."${this.table}"."updatedAt"
      IS 'Fecha y hora de última modificación del registro.';
    `);

        await queryRunner.query(`
      COMMENT ON CONSTRAINT "${this.primaryKeyConstraint}"
      ON "${this.schema}"."${this.table}"
      IS 'Restricción de clave primaria de la tabla de direcciones.';
    `);

        await queryRunner.query(`
      COMMENT ON CONSTRAINT "${this.fkUserConstraint}"
      ON "${this.schema}"."${this.table}"
      IS 'Restricción de clave foránea hacia security.users.id.';
    `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      ALTER TABLE "${this.schema}"."${this.table}"
      DROP CONSTRAINT IF EXISTS "${this.fkUserConstraint}";
    `);

        await queryRunner.query(`
      DROP INDEX IF EXISTS "${this.schema}"."${this.indexDefault}";
    `);

        await queryRunner.query(`
      DROP INDEX IF EXISTS "${this.schema}"."${this.indexUser}";
    `);

        await queryRunner.query(`
      DROP TABLE IF EXISTS "${this.schema}"."${this.table}";
    `);
    }
}