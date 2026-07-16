import { MigrationInterface, QueryRunner } from "typeorm";
import {Logger} from "@nestjs/common";

export class AddedModulesAdministratorDefault1778525332588 implements MigrationInterface {
    private readonly logger = new Logger('AddedModulesAdministratorDefault1778525332588');

    public async up(queryRunner: QueryRunner): Promise<void> {
        this.logger.log(`Ingreso a la migración AddedModulesAdministratorDefault1778525332588.`);
        // ADMIN
        await queryRunner.query(`
            INSERT INTO security.modules (
                id, "idApplication", name, alias, description,
                status, "isRegistered", "createdAt", "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                m.name,
                m.alias,
                m.description,
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            CROSS JOIN (
                VALUES
                    ('Comercial', 'commercial', 'Gestione clientes, órdenes y agendamientos'),
                    ('Administración', 'administration', 'Realice la administración'),
                    ('Ayuda', 'help', 'Consulte guías y soporte del sistema'),
                    ('Gestión', 'management', 'Realice la gestión operativa'),
                    ('Inventario', 'inventory', 'Administre productos y stock'),
                    ('Procesos', 'process', 'Realice sus procesos'),
                    ('Reportes', 'reports', 'Consulte reportes del sistema'),
                    ('Monitoreo', 'monitoring', 'Supervise el estado del sistema')
            ) AS m(name, alias, description)
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.modules sm
                  WHERE sm."idApplication" = a.id
                    AND sm.alias = m.alias
              );
        `);

        // CLIENTE MOBILE
        await queryRunner.query(`
            INSERT INTO security.modules (
                id, "idApplication", name, alias, description,
                status, "isRegistered", "createdAt", "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                'Gestión Operativa',
                'operational-management',
                'Gestione las operaciones del plataforma GeoDispatch',
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.modules sm
                  WHERE sm."idApplication" = a.id
                    AND sm.alias = 'operational-management'
              );
        `);

        // TÉCNICO MOBILE
        await queryRunner.query(`
            INSERT INTO security.modules (
                id, "idApplication", name, alias, description,
                status, "isRegistered", "createdAt", "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                a.id,
                'Gestión Operativa',
                'operational-management',
                'Gestione las actividades operativas asignadas al técnico',
                'A',
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            WHERE c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.modules sm
                  WHERE sm."idApplication" = a.id
                    AND sm.alias = 'operational-management'
              );
        `);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DELETE FROM security.modules sm
            USING security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            WHERE sm."idApplication" = a.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-admin'
              AND sm.alias IN (
                  'commercial',
                  'administration',
                  'help',
                  'management',
                  'inventory',
                  'process',
                  'reports',
                  'monitoring'
              );
        `);

        await queryRunner.query(`
            DELETE FROM security.modules sm
            USING security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            WHERE sm."idApplication" = a.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-mobile'
              AND sm.alias = 'operational-management';
        `);

        await queryRunner.query(`
            DELETE FROM security.modules sm
            USING security.applications a
            INNER JOIN security.company c ON c.id = a."idCompany"
            WHERE sm."idApplication" = a.id
              AND c.identification = '1391936359001'
              AND a.alias = 'geodispatch-technicians'
              AND sm.alias = 'operational-management';
        `);

    }

}