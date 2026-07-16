import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserMobilVerificationTable1779894621775 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            CREATE EXTENSION IF NOT EXISTS "pgcrypto";
        `);

        await queryRunner.query(`
            CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
        `);

        await queryRunner.query(`
            CREATE SCHEMA IF NOT EXISTS "security";
        `);

        const res: Array<{ exists: boolean }> = await queryRunner.query(`
            SELECT to_regclass('security."user_mobile_verification"') IS NOT NULL AS exists;
        `);

        const exists = Boolean(res?.[0]?.exists);

        if (exists) {
            return;
        }

        await queryRunner.query(`
            CREATE TABLE security."user_mobile_verification"
            (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),

                "idUser" uuid NOT NULL,

                "identification" varchar(20) NOT NULL,

                "selfieDocumentViewUrl" varchar(500) NOT NULL,
                "selfieDocumentDownloadUrl" varchar(500) NOT NULL,
                "selfieDocumentImageUrl" varchar(500) NOT NULL,

                "status" varchar(30) NOT NULL DEFAULT 'UNDER_REVIEW',

                "rejectionReason" text NULL,

                "reviewedBy" uuid NULL,

                "reviewedAt" TIMESTAMP NULL,

                "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "bse_css_pk_user_mobile_verification_id"
                    PRIMARY KEY ("id"),

                CONSTRAINT "bse_css_fk_user_mobile_verification_user"
                    FOREIGN KEY ("idUser")
                    REFERENCES security."users" ("id")
                    ON DELETE CASCADE
                    ON UPDATE CASCADE,

                CONSTRAINT "bse_css_fk_user_mobile_verification_reviewed_by"
                    FOREIGN KEY ("reviewedBy")
                    REFERENCES security."users" ("id")
                    ON DELETE SET NULL
                    ON UPDATE CASCADE,

                CONSTRAINT "bse_css_chk_user_mobile_verification_status"
                    CHECK ("status" IN (
                        'UNDER_REVIEW',
                        'VERIFIED',
                        'REJECTED'
                    ))
            );
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_user_mobile_verification_user"
            ON security."user_mobile_verification" ("idUser");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_user_mobile_verification_status"
            ON security."user_mobile_verification" ("status");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_user_mobile_verification_reviewed_by"
            ON security."user_mobile_verification" ("reviewedBy");
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_user_mobile_verification_reviewed_by";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_user_mobile_verification_status";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_user_mobile_verification_user";
        `);

        await queryRunner.query(`
            DROP TABLE IF EXISTS security."user_mobile_verification" CASCADE;
        `);
    }

}