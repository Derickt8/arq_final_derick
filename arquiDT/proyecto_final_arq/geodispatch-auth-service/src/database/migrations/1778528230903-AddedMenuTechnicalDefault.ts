import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedMenuTechnicalDefault1778528230903 implements MigrationInterface {

    private readonly logger = new Logger('AddedMenuTechnicalDefault1778528230903');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de menús técnico...');

        // ─────────────────────────────────────────────────────────────
        // MENÚ PADRE TÉCNICO
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.menu (
                id,
                "idModule",
                "idParentMenu",
                label,
                alias,
                status,
                "isRegistered",
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                m.id,
                NULL,
                'Operaciones Técnicas',
                'technical.operations.menu',
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND m.alias = 'operational-management'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = 'technical.operations.menu'
              );
        `);

        this.logger.log('Menú principal técnico creado o ya existente.');

        // ─────────────────────────────────────────────────────────────
        // SUBMENÚS TÉCNICO
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.menu (
                id,
                "idModule",
                "idParentMenu",
                label,
                alias,
                status,
                "isRegistered",
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                m.id,
                parent.id,
                child_data.label,
                child_data.alias,
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            INNER JOIN security.menu parent
                ON parent."idModule" = m.id
               AND parent.alias = 'technical.operations.menu'
            CROSS JOIN (
                VALUES
                    ('Dashboard Técnico', 'technical.dashboard'),
                    ('Instalaciones', 'technical.installations'),
                    ('Mantenimientos', 'technical.maintenance'),
                    ('Órdenes asignadas', 'technical.orders'),
                    ('Rutas', 'technical.routes'),
                    ('Monitoreo', 'technical.monitoring'),
                    ('Reportes técnicos', 'technical.reports'),
                    ('Perfil técnico', 'technical.profile')
            ) AS child_data(label, alias)
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND m.alias = 'operational-management'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = child_data.alias
              );
        `);

        this.logger.log('Submenús técnico creados o ya existentes.');
        this.logger.log('Finalizó creación de menús técnico.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo menús técnico...');

        // SUBMENÚS
        await queryRunner.query(`
            DELETE FROM security.menu menu
            USING security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE menu."idModule" = m.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND menu.alias IN (
                  'technical.dashboard',
                  'technical.installations',
                  'technical.maintenance',
                  'technical.orders',
                  'technical.routes',
                  'technical.monitoring',
                  'technical.reports',
                  'technical.profile'
              );
        `);

        // MENÚ PADRE
        await queryRunner.query(`
            DELETE FROM security.menu menu
            USING security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE menu."idModule" = m.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND menu.alias = 'technical.operations.menu';
        `);

        this.logger.warn('Menús técnico eliminados.');

    }

}