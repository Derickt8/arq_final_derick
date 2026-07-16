import { EntityManager } from 'typeorm';
import { INestApplication } from '@nestjs/common';

export async function clearDatabase(app: INestApplication): Promise<void> {
  const entityManager = app.get(EntityManager);

  const tableNames = entityManager.connection.entityMetadatas
    .map((entity) => {
      const tableName = entity.tableName;
      return `"customer"."${tableName}"`;
    })
    .join(', ');

  await entityManager.query(`
    TRUNCATE ${tableNames} RESTART IDENTITY CASCADE;
  `);
}
