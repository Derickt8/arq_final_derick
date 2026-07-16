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
import { MobileVerificationController } from '../user-mobile-verification.controller';
import { UserMobileVerificationSchema } from '../../common/schemas/usersMobilVerification.schema';
import { UserMobileVerificationService } from '../user-mobile-verification.service';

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
          UserMobileVerificationSchema,
        ]),
      ],
      controllers: [MobileVerificationController],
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
        UserMobileVerificationService,
        {
          provide: GoogleDriveService,
          useValue: {
            uploadFileFromBuffer: jest.fn().mockResolvedValue({
              id: 'mock-drive-id',
              name: 'despacho.jpg',
              webViewLink: 'https://drive.google.com/mock-view-link',
              webContentLink: 'https://drive.google.com/mock-download-link',
              imageUrl: 'https://drive.google.com/mock-image-url',
            }),
          },
        },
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
    it('Should create a mobile verification request successfully', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('selfieDocumentViewUrl');
    });
    it('Should fail when user is not found', async () => {
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: faker.string.uuid() })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      expectErrorResponse(
        response,
        i18nService.translate('translate.user_not_found'),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should fail when selfie file is missing', async () => {
      const users = seedService.getUsers();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .field('identification', faker.string.numeric(10));

      expectErrorResponse(
        response,
        i18nService.translate('translate.mobile_verification_file_required'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should fail when a verification request is already under review', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');
      const identification = faker.string.numeric(10);

      await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie1.jpg')
        .field('identification', identification);

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie2.jpg')
        .field('identification', identification);

      expectErrorResponse(
        response,
        i18nService.translate(
          'translate.mobile_verification_already_under_review',
        ),
        HttpStatus.CONFLICT,
      );
    });
    it('Should retrieve current user verification status', async () => {
      const users = seedService.getUsers();

      const response = await request(app.getHttpServer())
        .get('/api/v1/mobile-verification/my-status')
        .set('Accept', 'application/json')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        );

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should retrieve status by user ID parameter', async () => {
      const users = seedService.getUsers();

      const response = await request(app.getHttpServer())
        .get(`/api/v1/mobile-verification/users/${users[0].id}/status`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should retrieve all verification requests paginated', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/mobile-verification')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('total');
      expect(response.body.data).toBeInstanceOf(Array);
    });
    it('Should retrieve requests filtered by a search query', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/mobile-verification')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({ page: 1, limit: 10, search: '172' });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toBeInstanceOf(Array);
    });
    it('Should retrieve requests filtered by where status criteria', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/mobile-verification')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({
          page: 1,
          limit: 10,
          where: JSON.stringify({ status: 'UNDER_REVIEW' }),
        });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('data');
    });
    it('Should find a request by specific criteria', async () => {
      const users = seedService.getUsers();
      const targetIdentification = faker.string.numeric(10);
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[1].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', targetIdentification);

      const response = await request(app.getHttpServer())
        .get('/api/v1/mobile-verification/criteria')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .query({ identification: targetIdentification });

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty(
        'identification',
        targetIdentification,
      );
    });
    it('Should get a specific request by ID', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      const response = await request(app.getHttpServer())
        .get(`/api/v1/mobile-verification/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toHaveProperty('id', created.body.id);
    });
    it('Should fail to get a non-existent request', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/mobile-verification/${faker.string.uuid()}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expectErrorResponse(
        response,
        i18nService.translate('translate.mobile_verification_not_found'),
        HttpStatus.NOT_FOUND,
      );
    });
    it('Should update a verification request details', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[0].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      const responseUpdate = await request(app.getHttpServer())
        .put(`/api/v1/mobile-verification/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({ status: 'UNDER_REVIEW' });

      expect(responseUpdate.status).toBe(HttpStatus.OK);
    });
    it('Should approve a verification request successfully', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[1].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      const responseApprove = await request(app.getHttpServer())
        .put(`/api/v1/mobile-verification/approve/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({ reviewedBy: users[0].id });

      expect(responseApprove.status).toBe(HttpStatus.OK);
    });
    it('Should reject a verification request successfully', async () => {
      const users = seedService.getUsers();
      const fakeBuffer = Buffer.from('fake-selfie-image-content');

      const created: any = await request(app.getHttpServer())
        .post('/api/v1/mobile-verification/request')
        .set(
          'Authorization',
          `Bearer ${generateTestToken({ sub: users[1].id })}`,
        )
        .attach('selfieDocument', fakeBuffer, 'selfie.jpg')
        .field('identification', faker.string.numeric(10));

      const responseReject = await request(app.getHttpServer())
        .put(`/api/v1/mobile-verification/reject/${created.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          reviewedBy: users[0].id,
          rejectionReason: faker.lorem.sentence(),
        });

      expect(responseReject.status).toBe(HttpStatus.OK);
    });
  });
});
