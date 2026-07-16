import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  HttpStatus,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { AppModule } from '../../app.module';
import { SeedService } from '../../seed/seed.service';
import {
  clearDatabase,
  expectErrorResponse,
  generateTestToken,
} from '../../../test/utils';
import { AllExceptionFilter } from '../../common/filters/http-exception.filter';
import { CompanySchema } from '../../common/schemas/company.schema';
import { UsersSchema } from '../../common/schemas/users.schema';
import { ApplicationsSchema } from '../../common/schemas/applications.schema';
import { RolesSchema } from '../../common/schemas/roles.schema';
import { UserRolesSchema } from '../../common/schemas/usersRoles.schema';
import { I18nService } from 'nestjs-i18n';
import { UsersService } from '../../users/users.service';
import { UserRolesService } from '../../user-roles/userRoles.service';
import { ApplicationsService } from '../../applications/applications.service';
import { JwtService } from '@nestjs/jwt';
import { ProvidersHttp } from '../../../providers/providers.http';
import { ModuleSchema } from '../../common/schemas/modules.schema';
import { ModulesService } from '../../modules/modules.service';
import { MenusSchema } from '../../common/schemas/menus.schema';
import { MenusService } from '../../menus/menus.service';
import { RolesService } from '../../roles/roles.service';
import { UserAuthProvidersService } from '../../user-auth-providers/user-auth-providers.service';
import { CompanyService } from '../../company/company.service';
import { UserAuthProviderSchema } from '../../common/schemas/userAuthProvider.schema';
import { FirebaseAdminProvider } from '../../../config/firebase/firebase-admin.provider';
import { LegalContentSchema } from '../../common/schemas/legalContent.schema';
import { GoogleDriveService } from '../../google-drive/google-drive.service';
import { PermissionsSchema } from '../../common/schemas/permissions.schema';
import { AuthService } from '../../auth/auth.service';
import { IRoles } from '../../common/interfaces/roles.interface';
import { IApplication } from '../../common/interfaces/application.interface';
import { faker } from '@faker-js/faker';
import { PermissionsController } from '../permissions.controller';
import { PermissionsService } from '../permissions.service';

describe('permission e2e (Full Coverage)', () => {
  let app: INestApplication;
  let i18nService: I18nService;
  let seedService: SeedService;
  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
        TypeOrmModule.forFeature([
          ApplicationsSchema,
          CompanySchema,
          RolesSchema,
          UsersSchema,
          UserRolesSchema,
          ModuleSchema,
          MenusSchema,
          UserAuthProviderSchema,
          LegalContentSchema,
          PermissionsSchema,
        ]),
      ],
      controllers: [PermissionsController],
      providers: [
        AuthService,
        SeedService,
        UsersService,
        UserRolesService,
        ApplicationsService,
        JwtService,
        ProvidersHttp,
        ModulesService,
        MenusService,
        RolesService,
        UserAuthProvidersService,
        CompanyService,
        FirebaseAdminProvider,
        GoogleDriveService,
        PermissionsService
      ],
    }).compile();
    i18nService = moduleRef.get<I18nService>(I18nService);
    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        exceptionFactory: (errors) => {
          const messages = errors.map((err) => {
            const constraints = err.constraints
              ? Object.values(err.constraints)
              : [];

            return constraints[0];
          });

          return new BadRequestException({
            message: messages.length === 1 ? messages[0] : messages,
            error: 'Bad Request',
            statusCode: 400,
          });
        },
      }),
    );
    await app.init();
    seedService = app.get(SeedService);
  });
  beforeEach(async () => {
    await clearDatabase(app);
    await seedService.run();
  });
  afterAll(async () => {
    await app.close();
  });
  describe('POST /api/v1/permissions (Validation Cases)', () => {
    it('Should create a permission successfully with valid data', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: faker.string.alpha(10),
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          idMenu: menus[1].id,
          status: 'A',
        });

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should not create when name is empty', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: '',
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          idMenu: menus[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.name_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when name exceeds maximum length', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: faker.string.alpha(256),
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          idMenu: menus[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.name_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when name is not provided', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          idMenu: menus[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.name_not_empty'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when action is not provided', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: faker.string.alpha(10),
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          idMenu: menus[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.action_not_empty'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when idRole is not provided', async () => {
      const menus = seedService.getMenus();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: faker.string.alpha(10),
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idMenu: menus[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.idRole_not_empty'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when idMenu is not provided', async () => {
      const roles = seedService.getRoles();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          name: faker.string.alpha(10),
          action: ['READ', 'WRITE'],
          module: faker.string.alpha(8),
          description: faker.lorem.sentence().slice(0, 150),
          type: faker.string.alpha(12),
          idRole: roles[1].id,
          status: 'A',
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.idMenu_not_empty'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should retrieve a paginated list of permissions filtered by a where condition status active = A', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/permissions/findAll')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .query({
          page: 1,
          limit: 10,
          where: JSON.stringify({ status: ['A'] }),
        });

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body.data).toBeInstanceOf(Array);

      const expectedProperties = [
        'id',
        'name',
        'module',
        'action',
        'idRole',
        'status',
        'type',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.module).toEqual(expect.any(String));
        expect(item.action).toBeInstanceOf(Array);
        expect(item.idRole).toEqual(expect.any(String));
        expect(item.type).toEqual(expect.any(String));

        if (item.description !== undefined && item.description !== null) {
          expect(item.description).toEqual(expect.any(String));
        }

        expect(item.status).toEqual('A');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should retrieve a paginated list of permissions filtered by a where condition status inactive = I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/permissions/findAll')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .query({
          page: 1,
          limit: 10,
          where: JSON.stringify({ status: ['I'] }),
        });

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body.data).toBeInstanceOf(Array);

      const expectedProperties = [
        'id',
        'name',
        'module',
        'action',
        'idRole',
        'status',
        'type',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.module).toEqual(expect.any(String));
        expect(item.action).toBeInstanceOf(Array);
        expect(item.idRole).toEqual(expect.any(String));
        expect(item.type).toEqual(expect.any(String));

        if (item.description !== undefined && item.description !== null) {
          expect(item.description).toEqual(expect.any(String));
        }

        expect(item.status).toEqual('I');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should retrieve a paginated list of permissions filtered by multiple statuses A and I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/permissions/findAll')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .query({
          page: 1,
          limit: 10,
          where: JSON.stringify({ status: ['A', 'I'] }),
        });

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body.data).toBeInstanceOf(Array);

      const expectedProperties = [
        'id',
        'name',
        'module',
        'action',
        'idRole',
        'status',
        'type',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.module).toEqual(expect.any(String));
        expect(item.action).toBeInstanceOf(Array);
        expect(item.idRole).toEqual(expect.any(String));
        expect(item.type).toEqual(expect.any(String));

        if (item.description !== undefined && item.description !== null) {
          expect(item.description).toEqual(expect.any(String));
        }

        expect(['A', 'I']).toContain(item.status);
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should toggle permission status logically (Soft Delete / Restore)', async () => {
      const roles = seedService.getRoles();
      const menus = seedService.getMenus();

      const permissionPayload = {
        name: faker.string.alpha(10),
        action: ['READ', 'WRITE'],
        module: faker.string.alpha(8),
        description: faker.lorem.sentence().slice(0, 150),
        type: faker.string.alpha(12),
        idRole: roles[1].id,
        idMenu: menus[1].id,
        status: 'A',
      };

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/permissions/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(permissionPayload);

      expect(createResponse.body).toBeInstanceOf(Object);
      expect(createResponse.body).toHaveProperty('id');

      const deleteResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/permissions/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(deleteResponse.status).toBe(HttpStatus.OK);
      expect(deleteResponse.body.status).toEqual('I');

      const restoreResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/permissions/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(restoreResponse.status).toBe(HttpStatus.OK);
      expect(restoreResponse.body.status).toEqual('A');
    });
  });
});
