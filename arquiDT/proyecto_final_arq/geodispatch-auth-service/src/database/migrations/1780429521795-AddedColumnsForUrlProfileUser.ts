import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddedColumnsForUrlProfileUser1780429521795
    implements MigrationInterface
{
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      ALTER TABLE security.users
      ADD COLUMN IF NOT EXISTS "profilePicDriveId" VARCHAR(255) NULL;
    `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      ALTER TABLE security.users
      DROP COLUMN IF EXISTS "profilePicDriveId";
    `);
    }
}