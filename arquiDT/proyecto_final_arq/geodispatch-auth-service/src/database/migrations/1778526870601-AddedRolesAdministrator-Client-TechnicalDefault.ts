import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedRolesAdministratorClientTechnicalDefault1778526870601 implements MigrationInterface {

    private readonly logger = new Logger('AddedRolesAdministratorClientTechnicalDefault1778526870601');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de roles por defecto...');

        // ─────────────────────────────────────────────────────────────
        // ADMIN ROLE
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.roles (
                id,
                "idApplication",
                name,
                description,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                'ADMIN',
                'Administrador de la aplicación web administrativa',
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.roles r
                  WHERE r."idApplication" = a.id
                    AND r.name = 'ADMIN'
              );
        `);

        this.logger.log('Rol ADMIN creado o ya existente.');

        // ─────────────────────────────────────────────────────────────
        // CLIENT ROLE
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.roles (
                id,
                "idApplication",
                name,
                description,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                'CLIENT',
                'Cliente de la aplicación móvil',
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.roles r
                  WHERE r."idApplication" = a.id
                    AND r.name = 'CLIENT'
              );
        `);

        this.logger.log('Rol CLIENT creado o ya existente.');

        // ─────────────────────────────────────────────────────────────
        // TECHNICIAN ROLE
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.roles (
                id,
                "idApplication",
                name,
                description,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                'TECHNICIAN',
                'Técnico instalador de la aplicación móvil',
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.roles r
                  WHERE r."idApplication" = a.id
                    AND r.name = 'TECHNICIAN'
              );
        `);

        this.logger.log('Rol TECHNICIAN creado o ya existente.');
        this.logger.log('Finalizó la creación de roles por defecto.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo creación de roles por defecto...');

        await queryRunner.query(`
            DELETE FROM security.roles r
            USING security.applications a
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE r."idApplication" = a.id
              AND c.identification = '1391936359001'
              AND (
                    (a.alias = 'geodispatch-admin'
                        AND r.name = 'ADMIN')
                 OR
                    (a.alias = 'geodispatch-mobile'
                        AND r.name = 'CLIENT')
                 OR
                    (a.alias = 'geodispatch-technicians'
                        AND r.name = 'TECHNICIAN')
              );
        `);

        this.logger.warn('Roles por defecto eliminados.');

    }

}