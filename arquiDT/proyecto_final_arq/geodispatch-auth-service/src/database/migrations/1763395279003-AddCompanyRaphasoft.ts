import { MigrationInterface, QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

export class AddCompanyRaphasoft1763395279003 implements MigrationInterface {
  private readonly logger = new Logger('AddCompanyRaphasoft1763395279003');

  public async up(queryRunner: QueryRunner): Promise<void> {
    const identification = '1391936359001';

    const companyExists: Array<{ exists: boolean }> = await queryRunner.query(
      `
        SELECT EXISTS (
          SELECT 1
          FROM security."company"
          WHERE "identification" = $1
        ) AS exists
      `,
      [identification],
    );

    if (companyExists[0].exists) {
      this.logger.log(
        `Registro con identificación ${identification} ya existe. No se inserta.`,
      );
      return;
    }

    await queryRunner.query(
      `
        INSERT INTO security."company"
        (
          "businessName",
          "identification",
          "address",
          "mail",
          "mobile",
          "phone",
          "web",
          "facebook",
          "instagram",
          "twitter",
          "pathLogo",
          "status",
          "createdAt",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          ON CONFLICT ("identification") DO NOTHING
      `,
      [
        'Raphasoft',
        identification,
        'AV. 4 de noviembre',
        'soporte@geodispatch.com',
        '+593939255807',
        '0299999999',
        'https://www.raphasoft.com.ec',
        'https://www.facebook.com/raphasoft',
        'https://www.instagram.com/raphasoft',
        'https://twitter.com/raphasoft',
        'https://www.drive.raphasoft.com.ec',
        'A',
      ],
    );

    this.logger.log(
      `Registro de empresa con identificación ${identification} insertado.`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const identification = '1391936359001';

    await queryRunner.query(
      `
        DELETE FROM security."company"
        WHERE "identification" = $1
      `,
      [identification],
    );

    this.logger.log(
      `Registro de Raphasoft con identificación ${identification} eliminado.`,
    );
  }
}
