import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedMenuAdministratorDefault1778527549569 implements MigrationInterface {

    private readonly logger = new Logger('AddedMenuAdministratorDefault1778527549569');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de menús administrador...');

        // ─────────────────────────────────────────────────────────────
        // MENÚS PADRES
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
                menu_data.label,
                menu_data.alias,
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            CROSS JOIN (
                VALUES
                    ('administration', 'Administración', 'administration.menu'),
                    ('management', 'Gestión', 'management.menu'),
                    ('process', 'Procesos', 'process.menu'),
                    ('monitoring', 'Monitoreo', 'monitoring.menu'),
                    ('commercial', 'Comercial', 'commercial.menu'),
                    ('inventory', 'Inventario', 'inventory.menu'),
                    ('reports', 'Reportes', 'reports.menu'),
                    ('help', 'Ayuda', 'help.menu')
            ) AS menu_data(module_alias, label, alias)
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND m.alias = menu_data.module_alias
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = menu_data.alias
              );
        `);

        this.logger.log('Menús padres creados o ya existentes.');

        // ─────────────────────────────────────────────────────────────
        // SUBMENÚS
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
            CROSS JOIN (
                VALUES
                    ('administration', 'administration.menu', 'Usuarios', 'administration.param.users'),
                    ('administration', 'administration.menu', 'Roles', 'administration.param.roles'),
                    ('administration', 'administration.menu', 'Parámetros generales', 'administration.param.general'),

                    ('management', 'management.menu', 'Gestión de pedidos', 'management.orders'),
                    ('management', 'management.menu', 'Zonas', 'management.zones'),
                    ('management', 'management.menu', 'Programación', 'management.schedule'),
                    ('management', 'management.menu', 'Clientes', 'management.clients'),

                    ('process', 'process.menu', 'Despacho automático', 'process.dispatch'),
                    ('process', 'process.menu', 'Reglas de despacho', 'process.rules'),

                    ('monitoring', 'monitoring.menu', 'Rastreo GPS', 'monitoring.tracking'),
                    ('monitoring', 'monitoring.menu', 'Estado de entregas', 'monitoring.deliveries'),
                    ('monitoring', 'monitoring.menu', 'Mapa', 'monitoring.map'),

                    ('commercial', 'commercial.menu', 'Clientes', 'commercial.clients'),
                    ('commercial', 'commercial.menu', 'Órdenes', 'commercial.orders'),
                    ('commercial', 'commercial.menu', 'Agendamientos', 'commercial.schedule'),

                    ('inventory', 'inventory.menu', 'Productos', 'logistics.products'),
                    ('inventory', 'inventory.menu', 'Stock', 'logistics.stock'),
                    ('inventory', 'inventory.menu', 'Movimientos', 'logistics.movements'),

                    ('reports', 'reports.menu', 'Despachos', 'reports.dispatch'),
                    ('reports', 'reports.menu', 'Órdenes', 'reports.orders'),
                    ('reports', 'reports.menu', 'Inventario', 'reports.logistics'),

                    ('help', 'help.menu', 'Guía rápida', 'help.quick-guide'),
                    ('help', 'help.menu', 'Manual', 'help.manual'),
                    ('help', 'help.menu', 'FAQ', 'help.faq'),
                    ('help', 'help.menu', 'Soporte', 'help.support'),
                    ('help', 'help.menu', 'Acerca', 'help.about')
            ) AS child_data(module_alias, parent_alias, label, alias)
            INNER JOIN security.menu parent
                ON parent.alias = child_data.parent_alias
               AND parent."idModule" = m.id
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND m.alias = child_data.module_alias
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.menu existing
                  WHERE existing."idModule" = m.id
                    AND existing.alias = child_data.alias
              );
        `);

        this.logger.log('Submenús creados o ya existentes.');
        this.logger.log('Finalizó creación de menús administrador.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo menús administrador...');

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
              AND a.alias = 'geodispatch-admin'
              AND menu.alias IN (
                  'administration.param.users',
                  'administration.param.roles',
                  'administration.param.general',

                  'management.orders',
                  'management.zones',
                  'management.schedule',
                  'management.clients',

                  'process.dispatch',
                  'process.rules',

                  'monitoring.tracking',
                  'monitoring.deliveries',
                  'monitoring.map',

                  'commercial.clients',
                  'commercial.orders',
                  'commercial.schedule',

                  'logistics.products',
                  'logistics.stock',
                  'logistics.movements',

                  'reports.dispatch',
                  'reports.orders',
                  'reports.logistics',

                  'help.quick-guide',
                  'help.manual',
                  'help.faq',
                  'help.support',
                  'help.about'
              );
        `);

        // MENÚS PADRES
        await queryRunner.query(`
            DELETE FROM security.menu menu
            USING security.modules m
            INNER JOIN security.applications a
                ON a.id = m."idApplication"
            INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE menu."idModule" = m.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND menu.alias IN (
                  'administration.menu',
                  'management.menu',
                  'process.menu',
                  'monitoring.menu',
                  'commercial.menu',
                  'inventory.menu',
                  'reports.menu',
                  'help.menu'
              );
        `);

        this.logger.warn('Menús administrador eliminados.');

    }

}