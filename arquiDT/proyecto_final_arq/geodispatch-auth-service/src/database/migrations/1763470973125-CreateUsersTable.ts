import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateUsersTable1763470973125 implements MigrationInterface {
    private readonly logger = new Logger('CreateUsersTable1763470973125');

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

        const res: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."users"') IS NOT NULL AS exists;
    `);

        const exists = Boolean(res?.[0]?.exists);

        if (exists) {
            this.logger.log(
                `La tabla "security.users" ya existe. No se crea nuevamente.`,
            );
            return;
        }

        await queryRunner.query(`
            CREATE TABLE security."users"
            (
                "id"              uuid                    NOT NULL DEFAULT uuid_generate_v4(),
                "idCompany"       uuid                    NOT NULL,
                "idUserManager"   uuid                    NULL,
                "username"        character varying(100)  NOT NULL,
                "firstName"       character varying(255)  NOT NULL,
                "lastName"        character varying(255)  NOT NULL,
                "identification"  character varying(13)   NULL,
                "countryCode"     character varying(5)    NULL,
                "phoneNumber"           character varying(20)  NULL,
                "mail"            character varying(255)  NULL,
                "dateOfBirth"     date                    NULL,
                "profilePic"      character varying(500)  NULL,
                "isMobileUser"    boolean                 NOT NULL DEFAULT false,
                "codeTemp"        character varying(50)   NULL,
                "status"          character varying(1)    NOT NULL DEFAULT 'A',
                "createdAt"       TIMESTAMP               NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updatedAt"       TIMESTAMP               NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "bse_css_pk_usua_id" PRIMARY KEY ("id"),

                CONSTRAINT "FK_users_user_manager"
                    FOREIGN KEY ("idUserManager")
                        REFERENCES security."users"("id")
                        ON DELETE SET NULL,

                CONSTRAINT "bse_css_fk_usu_empr"
                    FOREIGN KEY ("idCompany")
                        REFERENCES security."company" ("id")
                        ON DELETE CASCADE
            );
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "css_idx_usua_mail"
                ON security."users" ("mail", "idCompany");
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_usua_username"
                ON security."users" ("username", "idCompany");
        `);

        await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_usua_mobil"
        ON security."users" ("phoneNumber", "idCompany");
    `);

        this.logger.log(
            `La tabla security.users fue creada sin password. La autenticación se manejará en user_auth_provider.`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `DROP TABLE IF EXISTS security."users" CASCADE;`,
        );

        this.logger.log(`La tabla security.users fue eliminada.`);
    }
}