import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedMenuClientDefault1778528114118 implements MigrationInterface {

    private readonly logger = new Logger('AddedMenuClientDefault1778528114118');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de menús cliente...');

        // ─────────────────────────────────────────────────────────────
        // MENÚ PADRE CLIENTE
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
                'Operaciones',
                'client.operations.menu',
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
              AND a.alias = 'geodispatch-mobile'
              AND m.alias = 'operational-management'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = 'client.operations.menu'
              );
        `);

        this.logger.log('Menú principal cliente creado o ya existente.');

        // ─────────────────────────────────────────────────────────────
        // SUBMENÚS CLIENTE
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
               AND parent.alias = 'client.operations.menu'
            CROSS JOIN (
                VALUES
                    ('Dashboard', 'client.dashboard'),
                    ('Mis sistemas', 'client.systems'),
                    ('Despacho automático', 'client.dispatch'),
                    ('Programación', 'client.schedule'),
                    ('Historial', 'client.history'),
                    ('Notificaciones', 'client.notifications'),
                    ('Monitoreo', 'client.monitoring'),
                    ('Perfil', 'client.profile')
            ) AS child_data(label, alias)
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND m.alias = 'operational-management'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = child_data.alias
              );
        `);

        this.logger.log('Submenús cliente creados o ya existentes.');
        this.logger.log('Finalizó creación de menús cliente.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo menús cliente...');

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
              AND a.alias = 'geodispatch-mobile'
              AND menu.alias IN (
                  'client.dashboard',
                  'client.systems',
                  'client.dispatch',
                  'client.schedule',
                  'client.history',
                  'client.notifications',
                  'client.monitoring',
                  'client.profile'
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
              AND a.alias = 'geodispatch-mobile'
              AND menu.alias = 'client.operations.menu';
        `);

        this.logger.warn('Menús cliente eliminados.');

    }

}