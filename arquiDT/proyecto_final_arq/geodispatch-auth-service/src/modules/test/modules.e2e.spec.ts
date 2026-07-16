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
import { faker } from '@faker-js/faker';
import { ModulesController } from '../modules.controller';

describe('modules e2e (Full Coverage)', () => {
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
      controllers: [ModulesController],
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
  describe('POST /api/v1/module (Validation Cases)', () => {
    it('Should create a module successfully with valid data', async () => {
      const applications = seedService.getApplications();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(12),
          alias: faker.string.alpha(8).toUpperCase(),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should fail when name is empty', async () => {
      const applications = seedService.getApplications();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: '',
          alias: faker.string.alpha(8).toUpperCase(),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.name_not_empty'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when alias is empty', async () => {
      const applications = seedService.getApplications();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(12),
          alias: '',
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.alias_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when name exceeds maximum length', async () => {
      const applications = seedService.getApplications();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(256),
          alias: faker.string.alpha(8).toUpperCase(),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.name_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when alias exceeds maximum length', async () => {
      const applications = seedService.getApplications();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(12),
          alias: faker.string.alpha(256),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.aliasModule_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when module alias already exists for the application', async () => {
      const applications = seedService.getApplications();
      const duplicateAlias = faker.string.alpha(8).toUpperCase();

      await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(12),
          alias: duplicateAlias,
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: faker.string.alpha(12),
          alias: duplicateAlias,
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.module_found_by_alias', {
          args: { alias: duplicateAlias },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should fail when module name already exists for the application', async () => {
      const applications = seedService.getApplications();
      const duplicateName = faker.string.alpha(12);

      await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: duplicateName,
          alias: faker.string.alpha(8).toUpperCase(),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idApplication: applications[0].id,
          name: duplicateName,
          alias: faker.string.alpha(8).toUpperCase(),
          description: faker.lorem.sentence().slice(0, 150),
          status: 'A',
          isRegistered: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.module_found_by_name', {
          args: { name: duplicateName },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should retrieve a paginated list of modules filtered by a where condition status active = A', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/module/findAll')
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
        'idApplication',
        'name',
        'alias',
        'description',
        'status',
        'isRegistered',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idApplication).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.alias).toEqual(expect.any(String));
        expect(item.description).toEqual(expect.any(String));
        expect(item.isRegistered).toEqual(expect.any(Boolean));
        expect(item.status).toEqual('A');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should retrieve a paginated list of modules filtered by a where condition status inactive = I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/module/findAll')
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
        'idApplication',
        'name',
        'alias',
        'description',
        'status',
        'isRegistered',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idApplication).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.alias).toEqual(expect.any(String));
        expect(item.description).toEqual(expect.any(String));
        expect(item.isRegistered).toEqual(expect.any(Boolean));
        expect(item.status).toEqual('I');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should retrieve a paginated list of modules filtered by multiple statuses A and I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/module/findAll')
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
        'idApplication',
        'name',
        'alias',
        'description',
        'status',
        'isRegistered',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idApplication).toEqual(expect.any(String));
        expect(item.name).toEqual(expect.any(String));
        expect(item.alias).toEqual(expect.any(String));
        expect(item.description).toEqual(expect.any(String));
        expect(item.isRegistered).toEqual(expect.any(Boolean));
        expect(['A', 'I']).toContain(item.status);
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });

    it('Should toggle module status logically (Soft Delete / Restore)', async () => {
      const applications = seedService.getApplications();

      const modulePayload = {
        idApplication: applications[0].id,
        name: faker.string.alpha(12),
        alias: faker.string.alpha(8).toUpperCase(),
        description: faker.lorem.sentence().slice(0, 150),
        status: 'A',
        isRegistered: true,
      };

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/module/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(modulePayload);

      expect(createResponse.body).toBeInstanceOf(Object);
      expect(createResponse.body).toHaveProperty('id');

      const deleteResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/module/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(deleteResponse.status).toBe(HttpStatus.OK);
      expect(deleteResponse.body.status).toEqual('I');

      const restoreResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/module/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(restoreResponse.status).toBe(HttpStatus.OK);
      expect(restoreResponse.body.status).toEqual('A');
    });
  });
});
