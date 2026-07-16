import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedColumnsForVerificationUser1779827448875 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

        await queryRunner.query(`
            ALTER TABLE security."users"
            ADD COLUMN IF NOT EXISTS "isMobileVerified" boolean NOT NULL DEFAULT false;
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            ADD COLUMN IF NOT EXISTS "mobileVerificationStatus" varchar(30) NOT NULL DEFAULT 'NOT_SENT';
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            ADD COLUMN IF NOT EXISTS "mobileVerifiedAt" TIMESTAMP NULL;
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            ADD COLUMN IF NOT EXISTS "mobileVerifiedBy" uuid NULL;
        `);

        await queryRunner.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'bse_css_fk_usua_mobile_verified_by'
                ) THEN
                    ALTER TABLE security."users"
                    ADD CONSTRAINT "bse_css_fk_usua_mobile_verified_by"
                    FOREIGN KEY ("mobileVerifiedBy")
                    REFERENCES security."users" ("id")
                    ON DELETE SET NULL
                    ON UPDATE CASCADE;
                END IF;
            END $$;
        `);

        await queryRunner.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'bse_css_chk_usua_mobile_verification_status'
                ) THEN
                    ALTER TABLE security."users"
                    ADD CONSTRAINT "bse_css_chk_usua_mobile_verification_status"
                    CHECK ("mobileVerificationStatus" IN (
                        'NOT_SENT',
                        'UNDER_REVIEW',
                        'VERIFIED',
                        'REJECTED'
                    ));
                END IF;
            END $$;
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_usua_mobile_verification_status"
            ON security."users" ("mobileVerificationStatus");
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "css_idx_usua_is_mobile_verified"
            ON security."users" ("isMobileVerified");
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_usua_is_mobile_verified";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_usua_mobile_verification_status";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP CONSTRAINT IF EXISTS "bse_css_chk_usua_mobile_verification_status";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP CONSTRAINT IF EXISTS "bse_css_fk_usua_mobile_verified_by";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP COLUMN IF EXISTS "mobileVerifiedBy";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP COLUMN IF EXISTS "mobileVerifiedAt";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP COLUMN IF EXISTS "mobileVerificationStatus";
        `);

        await queryRunner.query(`
            ALTER TABLE security."users"
            DROP COLUMN IF EXISTS "isMobileVerified";
        `);
    }
}