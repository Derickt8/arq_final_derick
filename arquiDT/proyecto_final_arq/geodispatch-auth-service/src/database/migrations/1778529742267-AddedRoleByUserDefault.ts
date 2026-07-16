import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedRoleByUserDefault1778529742267 implements MigrationInterface {

    private readonly logger = new Logger('AddedRoleByUserDefault1778529742267');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando asignación de rol ADMIN al usuario...');

        await queryRunner.query(`
            INSERT INTO security.roles_by_user (
                id,
                "idRole",
                "idUser",
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                r.id,
                u.id,
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.users u
            INNER JOIN security.roles r
                ON r.name = 'ADMIN'
            INNER JOIN security.applications a
                ON a.id = r."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND u.identification = '1723304356'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.roles_by_user ru
                  WHERE ru."idUser" = u.id
                    AND ru."idRole" = r.id
              );
        `);

        this.logger.log('Rol ADMIN asignado o ya existente para el usuario.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo asignación de rol ADMIN al usuario...');

        await queryRunner.query(`
            DELETE FROM security.roles_by_user ru
            USING security.users u,
                  security.roles r,
                  security.applications a,
                  security.company c
            WHERE ru."idUser" = u.id
              AND ru."idRole" = r.id
              AND r."idApplication" = a.id
              AND a."idCompany" = c.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND r.name = 'ADMIN'
              AND u.identification = '1723304356';
        `);

        this.logger.warn('Asignación de rol ADMIN revertida.');

    }

}