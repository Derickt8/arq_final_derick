import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPermissionsAdministratorDefault1778529112985 implements MigrationInterface {

    private readonly logger = new Logger('AddedPermissionsAdministratorDefault1778529112985');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de permisos ADMIN...');

        await queryRunner.query(`
            INSERT INTO security.permissions (
                id,
                name,
                description,
                module,
                action,
                "idRole",
                "createdAt",
                "updatedAt",
                status,
                type
            )
            SELECT
                uuid_generate_v4(),
                p.name,
                p.description,
                p.module,
                ARRAY['read', 'create', 'update', 'delete']::text[],
                r.id,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP,
                'A',
                'menu'
            FROM security.roles r
                INNER JOIN security.applications a
            ON a.id = r."idApplication"
                INNER JOIN security.company c
                ON c.id = a."idCompany"
                CROSS JOIN (

                VALUES

                -- ADMINISTRACIÓN
                ('Administración', 'Permiso para acceder a Administración', 'administration.menu'),

                ('Usuarios', 'Permiso para acceder a Usuarios', 'administration.param.users'),
                ('Roles', 'Permiso para acceder a Roles', 'administration.param.roles'),
                ('Parámetros generales', 'Permiso para acceder a Parámetros generales', 'administration.param.general'),

                -- GESTIÓN
                ('Gestión', 'Permiso para acceder a Gestión', 'management.menu'),

                ('Gestión de pedidos', 'Permiso para acceder a Gestión de pedidos', 'management.orders'),
                ('Zonas', 'Permiso para acceder a Zonas', 'management.zones'),
                ('Programación', 'Permiso para acceder a Programación', 'management.schedule'),
                ('Clientes', 'Permiso para acceder a Clientes', 'management.clients'),

                -- PROCESOS
                ('Procesos', 'Permiso para acceder a Procesos', 'process.menu'),

                ('Despacho automático', 'Permiso para acceder a Despacho automático', 'process.dispatch'),
                ('Reglas de despacho', 'Permiso para acceder a Reglas de despacho', 'process.rules'),

                -- MONITOREO
                ('Monitoreo', 'Permiso para acceder a Monitoreo', 'monitoring.menu'),

                ('Rastreo GPS', 'Permiso para acceder a Rastreo GPS', 'monitoring.tracking'),
                ('Estado de entregas', 'Permiso para acceder a Estado de entregas', 'monitoring.deliveries'),
                ('Mapa', 'Permiso para acceder a Mapa', 'monitoring.map'),

                -- COMERCIAL
                ('Comercial', 'Permiso para acceder a Comercial', 'commercial.menu'),

                ('Clientes', 'Permiso para acceder a Clientes', 'commercial.clients'),
                ('Órdenes', 'Permiso para acceder a Órdenes', 'commercial.orders'),
                ('Agendamientos', 'Permiso para acceder a Agendamientos', 'commercial.schedule'),

                -- INVENTARIO
                ('Inventario', 'Permiso para acceder a Inventario', 'inventory.menu'),

                ('Productos', 'Permiso para acceder a Productos', 'logistics.products'),
                ('Stock', 'Permiso para acceder a Stock', 'logistics.stock'),
                ('Movimientos', 'Permiso para acceder a Movimientos', 'logistics.movements'),

                -- REPORTES
                ('Reportes', 'Permiso para acceder a Reportes', 'reports.menu'),

                ('Despachos', 'Permiso para acceder a Despacho', 'reports.dispatch'),
                ('Órdenes', 'Permiso para acceder a Órdenes', 'reports.orders'),
                ('Inventario', 'Permiso para acceder a Inventario', 'reports.logistics'),

                -- AYUDA
                ('Ayuda', 'Permiso para acceder a Ayuda', 'help.menu'),

                ('Guía rápida', 'Permiso para acceder a Guía rápida', 'help.quick-guide'),
                ('Manual', 'Permiso para acceder a Manual', 'help.manual'),
                ('FAQ', 'Permiso para acceder a FAQ', 'help.faq'),
                ('Soporte', 'Permiso para acceder a Soporte', 'help.support'),
                ('Acerca', 'Permiso para acceder a Acerca', 'help.about')

                ) AS p(name, description, module)

            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND r.name = 'ADMIN'
              AND NOT EXISTS (
                SELECT 1
                FROM security.permissions existing
                WHERE existing."idRole" = r.id
              AND existing.module = p.module
              AND existing.type = 'menu'
                );
        `);

        this.logger.log('Permisos ADMIN creados o ya existentes.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo permisos ADMIN...');

        await queryRunner.query(`
            DELETE FROM security.permissions p
                USING security.roles r
            INNER JOIN security.applications a
            ON a.id = r."idApplication"
                INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE p."idRole" = r.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND r.name = 'ADMIN'
              AND p.type = 'menu';
        `);

        this.logger.warn('Permisos ADMIN eliminados.');

    }

}