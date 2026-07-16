import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateUserRolesTable1765549441514 implements MigrationInterface {
    private readonly logger = new Logger('CreateUserRolesTable1765549441514');

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

        const res: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."roles_by_user"') IS NOT NULL AS exists;
    `);

        if (Boolean(res?.[0]?.exists)) {
            this.logger.log(
                'La tabla "security.roles_by_user" ya existe. No se crea nuevamente.',
            );
            return;
        }

        await queryRunner.query(`
            CREATE TABLE security."roles_by_user"
            (
                "id"          uuid                  NOT NULL DEFAULT uuid_generate_v4(),
                "idRole"      uuid                  NOT NULL,
                "idUser"      uuid                  NOT NULL,
                "status"      character varying(1)  NOT NULL DEFAULT 'A',
                "createdAt"   TIMESTAMP             NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updatedAt"   TIMESTAMP             NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "bse_css_pk_usua_rol_id"
                    PRIMARY KEY ("id"),

                CONSTRAINT "bse_css_fk_usu_usua"
                    FOREIGN KEY ("idUser")
                        REFERENCES security."users" ("id")
                        ON DELETE CASCADE,

                CONSTRAINT "bse_css_fk_usu_rol"
                    FOREIGN KEY ("idRole")
                        REFERENCES security."roles" ("id")
                        ON DELETE CASCADE
            );
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_usua_rol_unique"
                ON security."roles_by_user" ("idUser", "idRole");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_usua_rol_user_id"
                ON security."roles_by_user" ("idUser");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_usua_rol_role_id"
                ON security."roles_by_user" ("idRole");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_usua_rol_status"
                ON security."roles_by_user" ("status");
        `);

        this.logger.log(
            'La tabla security.roles_by_user fue creada correctamente con status.',
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `DROP INDEX IF EXISTS security."css_idx_usua_rol_status";`,
        );

        await queryRunner.query(
            `DROP INDEX IF EXISTS security."css_idx_usua_rol_unique";`,
        );

        await queryRunner.query(
            `DROP INDEX IF EXISTS security."css_idx_usua_rol_user_id";`,
        );

        await queryRunner.query(
            `DROP INDEX IF EXISTS security."css_idx_usua_rol_role_id";`,
        );

        await queryRunner.query(
            `DROP TABLE IF EXISTS security."roles_by_user";`,
        );

        this.logger.log(
            'La tabla security.roles_by_user fue eliminada correctamente.',
        );
    }
}