import { Logger } from '@nestjs/common';
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPermissionsClientDefault1778529438906 implements MigrationInterface {

    private readonly logger = new Logger('AddedPermissionsClientDefault1778529438906');

    public async up(queryRunner: QueryRunner): Promise<void> {

        this.logger.log('Iniciando creación de permisos CLIENT...');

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
                ('Operaciones', 'Permiso para acceder a Operaciones', 'client.operations.menu'),
                ('Dashboard', 'Permiso para acceder a Dashboard', 'client.dashboard'),
                ('Mis sistemas', 'Permiso para acceder a Mis sistemas', 'client.systems'),
                ('Despacho automático', 'Permiso para acceder a Despacho automático', 'client.dispatch'),
                ('Programación', 'Permiso para acceder a Programación', 'client.schedule'),
                ('Historial', 'Permiso para acceder a Historial', 'client.history'),
                ('Notificaciones', 'Permiso para acceder a Notificaciones', 'client.notifications'),
                ('Monitoreo', 'Permiso para acceder a Monitoreo', 'client.monitoring'),
                ('Perfil', 'Permiso para acceder a Perfil', 'client.profile')
                ) AS p(name, description, module)
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND r.name = 'CLIENT'
              AND NOT EXISTS (
                SELECT 1
                FROM security.permissions existing
                WHERE existing."idRole" = r.id
              AND existing.module = p.module
              AND existing.type = 'menu'
                );
        `);

        this.logger.log('Permisos CLIENT creados o ya existentes.');

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        this.logger.warn('Revirtiendo permisos CLIENT...');

        await queryRunner.query(`
            DELETE FROM security.permissions p
                USING security.roles r
            INNER JOIN security.applications a
            ON a.id = r."idApplication"
                INNER JOIN security.company c
                ON c.id = a."idCompany"
            WHERE p."idRole" = r.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND r.name = 'CLIENT'
              AND p.type = 'menu';
        `);

        this.logger.warn('Permisos CLIENT eliminados.');

    }

}