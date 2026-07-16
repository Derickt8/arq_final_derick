import { MigrationInterface, QueryRunner } from "typeorm";
import { Logger } from "@nestjs/common";
import * as bcrypt from 'bcryptjs';

export class AddedUserDefault1778524064460 implements MigrationInterface {
    private readonly logger = new Logger('AddedUserDefault1778524064460');

    private async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    public async up(queryRunner: QueryRunner): Promise<void> {
        this.logger.log(`Ingreso a la migración AddedUserDefault1778524064460.`);

        const passwordHash = await this.hashPassword('Admin123456');

        await queryRunner.query(
            `
            WITH company_found AS (
                SELECT c.id
                FROM security.company c
                WHERE c.identification = '1391936359001'
                LIMIT 1
            ),
            inserted_user AS (
                INSERT INTO security.users (
                    id,
                    "idCompany",
                    "idUserManager",
                    username,
                    "firstName",
                    "lastName",
                    identification,
                    "phoneNumber",
                    mail,
                    "dateOfBirth",
                    "profilePic",
                    "isMobileUser",
                    "codeTemp",
                    status,
                    "createdAt",
                    "updatedAt",
                    "countryCode"
                )
                SELECT
                    uuid_generate_v4(),
                    cf.id,
                    NULL,
                    'jfonseca',
                    'José Emilio',
                    'Fonseca Paz',
                    '1723304356',
                    '0991234567',
                    'administrador@raphasoft.com',
                    '1994-05-06'::date,
                    'https://example.com/avatar.png',
                    false,
                    NULL,
                    'A',
                    CURRENT_TIMESTAMP,
                    CURRENT_TIMESTAMP,
                    NULL
                FROM company_found cf
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM security.users u
                    WHERE u.identification = '1723304356'
                       OR u.username = 'jfonseca'
                       OR u.mail = 'administrador@raphasoft.com'
                )
                RETURNING id
            ),
            user_found AS (
                SELECT id FROM inserted_user
                UNION
                SELECT u.id
                FROM security.users u
                WHERE u.identification = '1723304356'
                   OR u.username = 'jfonseca'
                   OR u.mail = 'administrador@raphasoft.com'
                LIMIT 1
            )
            INSERT INTO security.user_auth_provider (
                id,
                "idUser",
                provider,
                "providerUid",
                "fcmToken",
                "passwordHash",
                "emailVerified",
                "isEnabled",
                "lastLoginAt",
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                uf.id,
                'local',
                NULL,
                NULL,
                $1,
                true,
                true,
                NULL,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM user_found uf
            WHERE NOT EXISTS (
                SELECT 1
                FROM security.user_auth_provider uap
                WHERE uap."idUser" = uf.id
                  AND uap.provider = 'local'
            );
            `,
            [passwordHash],
        );

        this.logger.log(`Usuario administrador y proveedor local creados o ya existentes.`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        this.logger.warn(`Revirtiendo migración AddedUserDefault1778524064460.`);

        await queryRunner.query(`
            DELETE FROM security.user_auth_provider uap
            USING security.users u
            WHERE uap."idUser" = u.id
              AND u.provider = 'local'
              AND (
                    u.identification = '1723304356'
                 OR u.username = 'jfonseca'
                 OR u.mail = 'administrador@raphasoft.com'
              );
        `);

        await queryRunner.query(`
            DELETE FROM security.users
            WHERE identification = '1723304356'
               OR username = 'jfonseca'
               OR mail = 'administrador@raphasoft.com';
        `);

        this.logger.warn(`Usuario administrador eliminado.`);
    }
}