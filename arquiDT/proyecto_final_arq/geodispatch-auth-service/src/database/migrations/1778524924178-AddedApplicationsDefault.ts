import { MigrationInterface, QueryRunner } from "typeorm";
import {Logger} from "@nestjs/common";

export class AddedApplicationsDefault1778524924178 implements MigrationInterface {
    private readonly logger = new Logger('AddedApplicationsDefault1778524924178');

    public async up(queryRunner: QueryRunner): Promise<void> {
        this.logger.log(`Ingreso a la migración AddedApplicationsDefault1778524924178.`);
        // ─────────────────────────────────────────────────────────────
        // GEODISPATCH ADMIN
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.applications (
                id,
                "idCompany",
                name,
                alias,
                description,
                settings,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                c.id,
                'GEODISPATCH ADMIN',
                'geodispatch-admin',
                'Aplicación web administrativa del plataforma GeoDispatch',
                '{}'::jsonb,
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.company c
            WHERE c.identification = '1391936359001'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.applications a
                  WHERE a."idCompany" = c.id
                    AND a.alias = 'geodispatch-admin'
              );
        `);

        // ─────────────────────────────────────────────────────────────
        // GEODISPATCH MOBILE
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.applications (
                id,
                "idCompany",
                name,
                alias,
                description,
                settings,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                c.id,
                'GEODISPATCH MOBILE',
                'geodispatch-mobile',
                'Aplicación móvil para clientes del plataforma GeoDispatch',
                '{}'::jsonb,
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.company c
            WHERE c.identification = '1391936359001'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.applications a
                  WHERE a."idCompany" = c.id
                    AND a.alias = 'geodispatch-mobile'
              );
        `);

        // ─────────────────────────────────────────────────────────────
        // GEODISPATCH TECHNICIANS MOBILE
        // ─────────────────────────────────────────────────────────────
        await queryRunner.query(`
            INSERT INTO security.applications (
                id,
                "idCompany",
                name,
                alias,
                description,
                settings,
                status,
                "createdAt",
                "updatedAt"
            )
            SELECT
                uuid_generate_v4(),
                c.id,
                'GeoDispatch Technicians',
                'geodispatch-technicians',
                'Aplicación móvil para técnicos e instaladores del plataforma GeoDispatch',
                '{}'::jsonb,
                'A',
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            FROM security.company c
            WHERE c.identification = '1391936359001'
              AND NOT EXISTS (
                  SELECT 1
                  FROM security.applications a
                  WHERE a."idCompany" = c.id
                    AND a.alias = 'geodispatch-technicians'
              );
        `);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DELETE FROM security.applications a
            USING security.company c
            WHERE a."idCompany" = c.id
              AND c.identification = '1391936359001'
              AND a.alias IN (
                  'geodispatch-admin',
                  'geodispatch-mobile',
                  'geodispatch-technicians'
              );
        `);

    }

}