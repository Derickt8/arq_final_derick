import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPermissionsTechnicalDefault1778529549758 implements MigrationInterface {

    private readonly logger = new Logger('AddedPermissionsTechnicalDefault1778529549758');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de permisos TECHNICIAN...');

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

                -- PADRE
                ('Operaciones Técnicas', 'Permiso para acceder a Operaciones Técnicas', 'technical.operations.menu'),

                -- HIJOS
                ('Dashboard Técnico', 'Permiso para acceder a Dashboard Técnico', 'technical.dashboard'),
                ('Instalaciones', 'Permiso para acceder a Instalaciones', 'technical.installations'),
                ('Mantenimientos', 'Permiso para acceder a Mantenimientos', 'technical.maintenance'),
                ('Órdenes asignadas', 'Permiso para acceder a Órdenes asignadas', 'technical.orders'),
                ('Rutas', 'Permiso para acceder a Rutas', 'technical.routes'),
                ('Monitoreo', 'Permiso para acceder a Monitoreo', 'technical.monitoring'),
                ('Reportes técnicos', 'Permiso para acceder a Reportes técnicos', 'technical.reports'),
                ('Perfil técnico', 'Permiso para acceder a Perfil técnico', 'technical.profile')

                ) AS p(name, description, module)

            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND r.name = 'TECHNICIAN'
              AND NOT EXISTS (
                SELECT 1
                FROM security.permissions existing
                WHERE existing."idRole" = r.id
              AND existing.module = p.module
              AND existing.type = 'menu'
                );
        `);

        this.logger.log('Permisos TECHNICIAN creados o ya existentes.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo permisos TECHNICIAN...');

        await queryRunner.query(`
            DELETE FROM security.permissions p
                USING security.roles r
            INNER JOIN security.applications a
            ON a.id = r."idApplication"
                INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE p."idRole" = r.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND r.name = 'TECHNICIAN'
              AND p.type = 'menu';
        `);

        this.logger.warn('Permisos TECHNICIAN eliminados.');

    }

}