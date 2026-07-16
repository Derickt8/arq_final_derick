import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class CreateLegalContentTable1779808290890
    implements MigrationInterface
{
    private readonly logger = new Logger(
        'CreateLegalContentTable1779808290890',
    );

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "security";`);

        const res: Array<{ exists: boolean }> = await queryRunner.query(`
      SELECT to_regclass('security."legal_content"') IS NOT NULL AS exists;
    `);

        const exists = Boolean(res?.[0]?.exists);

        if (!exists) {
            await queryRunner.query(`
                CREATE TABLE security."legal_content"
                (
                    "id"            uuid         NOT NULL DEFAULT uuid_generate_v4(),
                    "idApplication" uuid         NOT NULL,
                    "type"          varchar(50)  NOT NULL,
                    "title"         varchar(255) NOT NULL,
                    "content"       text         NOT NULL,
                    "version"       varchar(20)  NOT NULL DEFAULT '1.0.0',
                    "language"      varchar(10)  NOT NULL DEFAULT 'es',
                    "publishedAt"   TIMESTAMP NULL,
                    "status"        varchar(1)   NOT NULL DEFAULT 'A',
                    "createdAt"     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    "updatedAt"     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT "bse_css_pk_lega_id" PRIMARY KEY ("id")
                );
            `);

            await queryRunner.query(`
                ALTER TABLE security."legal_content"
                    ADD CONSTRAINT "bse_css_fk_lega_apli"
                        FOREIGN KEY ("idApplication")
                            REFERENCES security."applications" ("id")
                            ON UPDATE CASCADE
                            ON DELETE RESTRICT;
            `);

            await queryRunner.query(`
                CREATE UNIQUE INDEX IF NOT EXISTS "css_idx_lega_apli_type_lang_status"
                    ON security."legal_content" ("idApplication", "type", "language", "status")
                    WHERE "status" = 'A';
            `);

            await queryRunner.query(`
                CREATE INDEX IF NOT EXISTS "css_idx_lega_apli"
                    ON security."legal_content" ("idApplication");
            `);

            await queryRunner.query(`
                CREATE INDEX IF NOT EXISTS "css_idx_lega_type"
                    ON security."legal_content" ("type");
            `);

            await queryRunner.query(`
                CREATE INDEX IF NOT EXISTS "css_idx_lega_lang"
                    ON security."legal_content" ("language");
            `);

            this.logger.log(`Tabla security.legal_content creada.`);
        }

        await queryRunner.query(`
            INSERT INTO security."legal_content"
            ("idApplication", "type", "title", "content", "version", "language", "publishedAt", "status")
            SELECT app."id",
                   data."type",
                   data."title",
                   data."content",
                   '1.0.0',
                   'es',
                   CURRENT_TIMESTAMP,
                   'A'
            FROM security."applications" app
                     CROSS JOIN (
                VALUES
                    (
                        'privacy',
                        'Política de privacidad',
                        $$
                            <p><strong>GeoDispatch</strong>, aplicación desarrollada por <strong>Raphasoft S.A.S.</strong>, protege la información personal de sus usuarios conforme a la normativa ecuatoriana vigente sobre protección de datos personales.</p>

<h3>1. Información que recopilamos</h3>
<p>Podemos solicitar datos como nombre, correo electrónico, número de teléfono, cédula, ubicación, direcciones de entrega, datos de documentos, información de pedidos, rastreo GPS de entregas y datos necesarios para despachos o soporte técnico.</p>

<h3>2. Finalidad del uso de datos</h3>
<p>Utilizamos la información para crear y administrar tu cuenta, verificar tu identidad, gestionar compras, instalaciones, dispositivos inteligentes, soporte técnico, notificaciones y mejoras del servicio.</p>

<h3>3. Datos de ubicación</h3>
<p>La ubicación se utiliza para registrar direcciones de entrega, visualizar dispositivos en mapas y mejorar la gestión del plataforma GeoDispatch.</p>

<h3>4. Verificación de identidad</h3>
<p>Cuando verificas tu identidad, la cédula y fotografía del documento se usan únicamente para validar la cuenta, prevenir fraudes y habilitar beneficios para usuarios verificados.</p>

<h3>5. Compras y consumidor</h3>
<p>En compras realizadas dentro de la aplicación, podremos tratar información necesaria para facturación, entrega, garantía, atención al cliente y cumplimiento de obligaciones comerciales aplicables en Ecuador.</p>

<h3>6. Seguridad</h3>
<p>Aplicamos medidas técnicas y organizativas razonables para proteger la información contra accesos no autorizados, pérdida, alteración o uso indebido.</p>

<h3>7. Compartición de información</h3>
<p>No vendemos información personal. Solo compartiremos datos con proveedores necesarios para operar el servicio, procesar pagos, brindar soporte técnico o cumplir obligaciones legales.</p>

<h3>8. Derechos del titular</h3>
<p>Como titular de los datos personales, puedes solicitar acceso, actualización, rectificación, eliminación u oposición conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador.</p>

<h3>9. Conservación de datos</h3>
<p>La información será conservada durante el tiempo necesario para prestar los servicios, atender garantías, cumplir obligaciones legales y mantener la seguridad de la plataforma.</p>

<h3>10. Contacto</h3>
<p>Para consultas relacionadas con privacidad y tratamiento de datos personales puedes comunicarte con los canales oficiales de atención de <strong>Raphasoft S.A.S.</strong>.</p>

<p><em>Última actualización: 2026</em></p>
$$
                    ),

                    (
                        'terms',
                        'Términos y condiciones',
                        $$
                            <p>Bienvenido a <strong>GeoDispatch</strong>, plataforma desarrollada por <strong>Raphasoft S.A.S.</strong>. Al utilizar esta aplicación aceptas los presentes términos y condiciones.</p>

<h3>1. Uso de la plataforma</h3>
<p>La aplicación permite administrar operaciones de despacho logístico, registrar direcciones, gestionar despachos, consultar información técnica y acceder a servicios relacionados con despacho logístico.</p>

<h3>2. Responsabilidad del usuario</h3>
<p>El usuario es responsable del uso adecuado de la plataforma, sus credenciales de acceso, dispositivos conectados, direcciones registradas y configuraciones realizadas.</p>

<h3>3. Verificación de identidad</h3>
<p>Algunas funcionalidades pueden requerir validación de identidad mediante cédula o documentación adicional para prevenir fraudes, proteger la cuenta y habilitar beneficios comerciales.</p>

<h3>4. Compras y pagos</h3>
<p>Las compras realizadas dentro de la aplicación estarán sujetas a disponibilidad, validación de pago, condiciones comerciales, entrega, facturación y políticas aplicables en Ecuador.</p>

<h3>5. Instalación y dispositivos</h3>
<p>El correcto funcionamiento de sistema de rastreo y entregas dependerá de la configuración adecuada, cobertura de red, conectividad y mantenimiento correspondiente.</p>

<h3>6. Garantías y soporte</h3>
<p>La garantía de productos y servicios se aplicará conforme a las condiciones informadas al momento de la compra, normativa aplicable y políticas internas de atención al cliente.</p>

<h3>7. Disponibilidad del servicio</h3>
<p>Raphasoft S.A.S. podrá realizar mantenimientos, actualizaciones o mejoras en la plataforma para garantizar seguridad, estabilidad y evolución del servicio.</p>

<h3>8. Propiedad intelectual</h3>
<p>La marca GeoDispatch, diseño, software, contenidos, procesos y componentes asociados pertenecen a Raphasoft S.A.S. o a sus respectivos titulares.</p>

<h3>9. Limitación de responsabilidad</h3>
<p>Raphasoft S.A.S. no será responsable por daños derivados del uso inadecuado de dispositivos, configuraciones erróneas, fallos eléctricos, mala conectividad o condiciones externas a la plataforma.</p>

<h3>10. Modificaciones</h3>
<p>Estos términos podrán ser actualizados cuando sea necesario. La versión vigente estará disponible dentro de la aplicación.</p>

<p><em>Última actualización: 2026</em></p>
$$
                    ),

                    (
                        'about',
                        'Acerca de GeoDispatch',
                        $$
                            <p><strong>GeoDispatch</strong> es una plataforma tecnológica desarrollada por <strong>Raphasoft S.A.S.</strong>, orientada a la gestión inteligente de despachos y logística de última milla.</p>

<h3>Nuestra misión</h3>
<p>Optimizar la logística de última milla mediante tecnología, automatización e inteligencia aplicada a sistemas de despacho urbano y comercial.</p>

<h3>Qué hacemos</h3>
<p>Integramos aplicaciones móviles, administración web, servicios de geolocalización para facilitar el monitoreo y control de entregas desde una sola plataforma.</p>

<h3>Características principales</h3>
<p>
                            • Gestión de válvulas inteligentes<br>
                            • Control remoto de dispositivos<br>
                            • Monitoreo de Rastreo GPS<br>
                            • Programación de despachos<br>
                            • Gestión de técnicos e instalaciones<br>
                            • Plataforma web y móvil integrada
</p>

<h3>Tecnología</h3>
<p>GeoDispatch utiliza tecnologías modernas de backend, aplicaciones móviles, IoT y servicios en la nube para brindar seguridad, escalabilidad y eficiencia.</p>

<h3>Raphasoft S.A.S.</h3>
<p>Raphasoft S.A.S. desarrolla soluciones tecnológicas orientadas a digitalización, automatización, integración de sistemas y mejora de procesos empresariales.</p>

<h3>Soporte</h3>
<p>Para soporte técnico o información adicional, comunícate con los canales oficiales de atención de Raphasoft S.A.S.</p>

<p><em>Versión 1.0.0 - 2026</em></p>
$$
                    )

            ) AS data("type", "title", "content")
            WHERE app."alias" = 'geodispatch-mobile'
              AND NOT EXISTS (
                SELECT 1
                FROM security."legal_content" lc
                WHERE lc."idApplication" = app."id"
                  AND lc."type" = data."type"
                  AND lc."language" = 'es'
                  AND lc."status" = 'A'
            );
        `);

        this.logger.log(`Contenido legal inicial insertado.`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE security."legal_content"
            DROP CONSTRAINT IF EXISTS "bse_css_fk_lega_apli";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_lega_apli_type_lang_status";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_lega_apli";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_lega_type";
        `);

        await queryRunner.query(`
            DROP INDEX IF EXISTS security."css_idx_lega_lang";
        `);

        await queryRunner.query(`
            DROP TABLE IF EXISTS security."legal_content";
        `);

        this.logger.log(`Tabla security.legal_content eliminada.`);
    }
}