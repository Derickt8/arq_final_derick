import { MigrationInterface, QueryRunner } from "typeorm";
import { Logger } from "@nestjs/common";

export class CreateUserAuthProviderTable1777396707317 implements MigrationInterface {
    private readonly logger = new Logger('CreateUserAuthProviderTable1777396707317');

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

        const res: Array<{ exists: boolean }> = await queryRunner.query(`
            SELECT to_regclass('security."user_auth_provider"') IS NOT NULL AS exists;
        `);

        const exists = Boolean(res?.[0]?.exists);

        if (exists) {
            this.logger.log(
                `La tabla "security.user_auth_provider" ya existe. No se crea nuevamente.`,
            );
            return;
        }

        await queryRunner.query(`
            CREATE TABLE security."user_auth_provider"
            (
                "id"              uuid                  NOT NULL DEFAULT uuid_generate_v4(),
                "idUser"          uuid                  NOT NULL,

                "provider"        character varying(50) NOT NULL,
                "providerUid"     character varying(255) NULL,
                "fcmToken"     character varying(500) NULL,
                "passwordHash"    character varying(255) NULL,

                "emailVerified"   boolean               NOT NULL DEFAULT false,
                "isEnabled"       boolean               NOT NULL DEFAULT true,
                "lastLoginAt"     TIMESTAMP             NULL,

                "createdAt"       TIMESTAMP             NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updatedAt"       TIMESTAMP             NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "pk_user_auth_provider_id"
                    PRIMARY KEY ("id"),

                CONSTRAINT "fk_user_auth_provider_user"
                    FOREIGN KEY ("idUser")
                        REFERENCES security."users" ("id")
                        ON DELETE CASCADE,

                CONSTRAINT "chk_user_auth_provider_provider"
                    CHECK ("provider" IN ('local', 'firebase_email', 'google', 'apple')),

                CONSTRAINT "chk_user_auth_provider_password"
                    CHECK (
                        ("provider" = 'local' AND "passwordHash" IS NOT NULL)
                            OR
                        ("provider" <> 'local' AND "passwordHash" IS NULL)
                        )
            );
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_user_auth_user_provider"
                ON security."user_auth_provider" ("idUser", "provider");
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_user_auth_provider_uid"
                ON security."user_auth_provider" ("provider", "providerUid")
                WHERE "providerUid" IS NOT NULL;
        `);

        await queryRunner.query(`
            CREATE INDEX "idx_user_auth_id_user"
                ON security."user_auth_provider" ("idUser");
        `);

        await queryRunner.query(`
            CREATE INDEX "idx_user_auth_provider"
                ON security."user_auth_provider" ("provider");
        `);

        await queryRunner.query(`
            CREATE INDEX "idx_user_auth_enabled"
            ON security."user_auth_provider" ("isEnabled");
        `);

        this.logger.log(
            `La tabla security.user_auth_provider fue creada correctamente con soporte para autenticación múltiple.`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE IF EXISTS security."user_auth_provider" CASCADE;
        `);

        this.logger.log(`La tabla security.user_auth_provider fue eliminada.`);
    }
}