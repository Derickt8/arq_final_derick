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
import { UserAuthProvidersController } from '../user-auth-providers.controller';
import { faker } from '@faker-js/faker';
import { UserMobileVerificationSchema } from '../../common/schemas/usersMobilVerification.schema';

describe('user-auth-providers e2e (Full Coverage)', () => {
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
      controllers: [UserAuthProvidersController],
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
        UserMobileVerificationSchema,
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
  describe('POST /api/v1/user-auth-providers (Validation Cases)', () => {
    it('Should create a user auth provider successfully with valid data', async () => {
      const users = seedService.getUsers();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: 'google',
          providerUid: faker.string.alphanumeric(20),
          isEnabled: true,
        });

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should fail when user already has the specified provider', async () => {
      const users = seedService.getUsers();
      const providerType = 'apple';

      const payload = {
        idUser: users[0].id,
        provider: providerType,
        providerUid: faker.string.alphanumeric(20),
        isEnabled: true,
      };

      await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(payload);

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(payload);

      expectErrorResponse(
        response,
        i18nService.translate('translate.provider_found', {
          args: { provider: providerType },
        }),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should fail when providerUid already exists for that provider type', async () => {
      const users = seedService.getUsers();
      const duplicateUid = faker.string.alphanumeric(20);
      const providerType = 'google';

      await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: providerType,
          providerUid: duplicateUid,
          isEnabled: true,
        });

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[1].id,
          provider: providerType,
          providerUid: duplicateUid,
          isEnabled: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.user_already_provider_found'),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should fail when local provider is missing passwordHash', async () => {
      const providerType = 'local';

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: faker.string.uuid(),
          provider: providerType,
          isEnabled: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.password_required_provider'),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should fail when external provider sends a passwordHash', async () => {
      const users = seedService.getUsers();
      const providerType = 'google';

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: providerType,
          providerUid: faker.string.alphanumeric(20),
          passwordHash: '$2b$10$hashedpasswordstring',
          isEnabled: true,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.only_password_provider_local'),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should retrieve a paginated list of providers filtered by a where condition provider', async () => {
      const providerType = 'google';

      const response = await request(app.getHttpServer())
        .get('/api/v1/user-auth-providers/findAll')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({
          page: 1,
          limit: 10,
          where: JSON.stringify({ provider: [providerType] }),
        });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body.data).toBeInstanceOf(Array);

      for (const item of response.body.data) {
        expect(item.provider).toEqual(providerType);
      }
    });
    it('Should retrieve a paginated list of providers filtered by a search query', async () => {
      const searchQuery = 'google';

      const response = await request(app.getHttpServer())
        .get('/api/v1/user-auth-providers/findAll')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .query({ page: 1, limit: 10, search: searchQuery });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body.data).toBeInstanceOf(Array);

      const expectedProperties = [
        'id',
        'idUser',
        'user',
        'provider',
        'providerUid',
        'fcmToken',
        'emailVerified',
        'isEnabled',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idUser).toEqual(expect.any(String));
        expect(item.user).toBeDefined();
        expect(item.provider).toEqual(expect.any(String));
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toBeDefined();
      expect(response.body.limit).toBeDefined();
    });
    it('Should find a user auth provider by id successfully', async () => {
      const users = seedService.getUsers();
      const providerType = 'firebase_email';

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: providerType,
          providerUid: faker.string.alphanumeric(20),
        });

      const response = await request(app.getHttpServer())
        .get(`/api/v1/user-auth-providers/findOne/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('id', created.body.id);
    });
    it('Should find a user auth provider by criteria', async () => {
      const users = seedService.getUsers();
      const customUid = faker.string.alphanumeric(25);
      const providerType = 'google';

      await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: providerType,
          providerUid: customUid,
        });

      const response = await request(app.getHttpServer())
        .get('/api/v1/user-auth-providers/findOneByCriteria')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({ providerUid: customUid, provider: providerType });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('providerUid', customUid);
    });
    it('Should update an existing user auth provider successfully', async () => {
      const users = seedService.getUsers();
      const providerType = 'google';

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/user-auth-providers/create')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idUser: users[0].id,
          provider: providerType,
          providerUid: faker.string.alphanumeric(20),
          isEnabled: true,
        });

      const responseUpdate: any = await request(app.getHttpServer())
        .put(`/api/v1/user-auth-providers/update/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          isEnabled: false,
        });

      expect(responseUpdate.statusCode).toEqual(HttpStatus.OK);
      expect(responseUpdate.body.isEnabled).toEqual(false);
    });
  });
});
