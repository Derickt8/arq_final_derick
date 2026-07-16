import { EntityManager } from 'typeorm';
import { INestApplication } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

export async function clearDatabase(app: INestApplication): Promise<void> {
  const entityManager = app.get(EntityManager);

  const tableNames = entityManager.connection.entityMetadatas
    .map((entity) => {
      const tableName = entity.tableName;
      return `"security"."${tableName}"`;
    })
    .join(', ');

  await entityManager.query(`
    TRUNCATE ${tableNames} RESTART IDENTITY CASCADE;
  `);
}

export function generateTestToken(payload?: any): string {
    return jwt.sign(
        {
            sub: 'test-user-id',
            app: 'test-app-id',
            role: 'ADMIN',
            ...payload,
        },
        process.env.JWT_SECRET ?? 'dev-jwt-secret-auth-E%GAkm}',
        {
            expiresIn: '1h',
        },
    );
}
export function expectErrorResponse(
    response: any,
    message: string,
    statusCode: number,
): void {
    expect(response.body).toHaveProperty('time');
    expect(response.body).toHaveProperty('path');
    expect(response.body).toHaveProperty('error');

    expect(response.body.error).toBeInstanceOf(Object);
    if (Array.isArray(response.body.error.message)) {
        expect(response.body.error.message).toContain(message);
    } else {
        expect(response.body.error.message).toEqual(message);
    }
    expect(response.body.error.statusCode).toEqual(statusCode);
}

export function expectValidationErrorResponse(
    response: any,
    statusCode = 400,
): void {
    expect(response.body).toHaveProperty('time');
    expect(response.body).toHaveProperty('path');
    expect(response.body).toHaveProperty('error');

    expect(response.body.error).toBeInstanceOf(Object);
    expect(response.body.error.statusCode).toEqual(statusCode);
}
export function expectSuccessLoginResponse(response: any): void {
    expect(response.status).toBe(200);

    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('application');
    expect(response.body).toHaveProperty('role');
    expect(response.body).toHaveProperty('menu');
}
export function generateInvalidSignatureToken(payload?: any): string {
    return jwt.sign(
        {
            sub: 'test-user-id',
            app: 'test-app-id',
            role: 'ADMIN',
            ...payload,
        },
        'invalid-test-secret',
        {
            expiresIn: '1h',
        },
    );
}
export function generateExpiredToken(payload?: any): string {
    return jwt.sign(
        {
            sub: 'test-user-id',
            app: 'test-app-id',
            role: 'ADMIN',
            ...payload,
        },
        process.env.JWT_SECRET ?? 'dev-jwt-secret-auth-E%GAkm}',
        {
            expiresIn: '-1s',
        },
    );
}