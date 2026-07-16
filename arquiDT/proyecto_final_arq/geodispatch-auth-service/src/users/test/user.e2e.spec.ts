import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  HttpStatus,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import { faker } from '@faker-js/faker';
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
import { ICompany } from '../../common/interfaces/company.interface';
import { UsersController } from '../users.controller';
import { IUser } from '../../common/interfaces/user.interface';

describe('User e2e (Full Coverage)', () => {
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
      controllers: [UsersController],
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
  describe('POST /api/v1/users (Validation Cases)', () => {
    it('Should create a new user successfully', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should not create when idCompany is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: '',
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          password: faker.internet.password().slice(0, 100),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.companyid_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when idCompany exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.alphanumeric(301),
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          password: faker.internet.password().slice(0, 100),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.companyid_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when username is empty', async () => {
      const company: ICompany[] = seedService.getCompanies();
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: '',
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.username_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when user exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(51),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.username_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when fistName is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: '',
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.firstname_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when fistName exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.string.alphanumeric(101),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.firstname_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when lastName is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.string.alphanumeric(15),
          lastName: '',
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.lastname_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when lastName exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.string.alphanumeric(101),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.lastname_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: '',
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.identificationUser_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(11),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.identification_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when countryCode is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: '',
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.countryCode_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when countryCode exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(6),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.countryCode_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when phoneNumber is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: '',
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.phoneNumber_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when phoneNumber exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(11),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.phoneNumber_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mail is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: faker.string.uuid(),
          username: faker.string.alphanumeric(50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(1),
          mail: '',
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.mail_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mail exceeds maximum length', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: `${faker.string.alphanumeric(60)}@${faker.string.alphanumeric(86)}.com`,
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.mail_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when dateOfBirth is empty', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: '',
          status: 'A',
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.dateOfBirth_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when dateOfBirth exceeds maximum length', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: `${faker.date.past().toISOString().split('T')[0]}X`,
          status: 'A',
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.dateOfBirth_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when dateOfBirth exceeds maximum length', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          profilePic: `${faker.internet.url()}/avatar.png?token=${faker.string.alphanumeric(280)}`,
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.profilePic_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when profilePicDriveId exceeds maximum length', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          profilePic: `${faker.internet.url()}/avatar.png?token=${faker.string.alphanumeric(280)}`,
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.profilePic_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when codeTemp exceeds maximum length', async () => {
      const company: ICompany[] = seedService.getCompanies();
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          countryCode: faker.string.numeric(5),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          codeTemp: faker.string.alphanumeric(51),
          idUserManager: null,
        });

      expectErrorResponse(
        response,
        i18nService.translate('translate.codeTemp_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create user why username is already used ', async () => {
      const company: ICompany[] = seedService.getCompanies();
      const user: IUser[] = seedService.getUsers();
      const userFromSeed = user[0];


      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idCompany: company[0].id,
          username: user[0].username,
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.verify_user_by_user_name', {
          args: {
            username: userFromSeed.username,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should not create user why mail is already used ', async () => {
      const company: ICompany[] = seedService.getCompanies();
      const user: IUser[] = seedService.getUsers();
      const userFromSeed = user[0];


      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: faker.string.numeric(10),
          mail: user[0].mail,
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.verify_user_by_mail', {
          args: {
            mail: userFromSeed.mail,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should not create user why phoneNumber is already used ', async () => {
      const company: ICompany[] = seedService.getCompanies();
      const user: IUser[] = seedService.getUsers();
     const duplicateMobil = (user[0] as any).phoneNumber;

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({
          idCompany: company[0].id,
          username: faker.internet.username().slice(0, 50),
          firstName: faker.person.firstName().slice(0, 100),
          lastName: faker.person.lastName().slice(0, 100),
          identification: faker.string.numeric(10),
          phoneNumber: duplicateMobil,
          mail: faker.internet.email().slice(0, 100),
          dateOfBirth: faker.date.past().toISOString().split('T')[0],
          status: 'A',
          idUserManager: null,
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.verify_user_by_mobil', {
          args: {
            mobil: duplicateMobil,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should retrieve a paginated list of users filtered by a where condition status active = A', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users/findAll')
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
        'idCompany',
        'username',
        'firstName',
        'lastName',
        'identification',
        'mail',
        'phoneNumber',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idCompany).toEqual(expect.any(String));
        expect(item.username).toEqual(expect.any(String));
        expect(item.firstName).toEqual(expect.any(String));
        expect(item.lastName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.mail).toEqual(expect.any(String));
        expect(item.phoneNumber).toEqual(expect.any(String));

        if (item.idUserManager !== undefined && item.idUserManager !== null) {
          expect(item.idUserManager).toEqual(expect.any(String));
        }
        if (item.address !== undefined && item.address !== null) {
          expect(item.address).toEqual(expect.any(String));
        }
        if (item.dateOfBirth !== undefined && item.dateOfBirth !== null) {
          expect(item.dateOfBirth).toEqual(expect.any(String));
        }
        if (item.codeTemp !== undefined && item.codeTemp !== null) {
          expect(item.codeTemp).toEqual(expect.any(String));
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
    it('Should retrieve a paginated list of user filtered by a where condition status inactive = I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users/findAll')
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
        'idCompany',
        'username',
        'firstName',
        'lastName',
        'identification',
        'mail',
        'phoneNumber',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idCompany).toEqual(expect.any(String));
        expect(item.username).toEqual(expect.any(String));
        expect(item.firstName).toEqual(expect.any(String));
        expect(item.lastName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.mail).toEqual(expect.any(String));
        expect(item.phoneNumber).toEqual(expect.any(String));

        if (item.idUserManager !== undefined && item.idUserManager !== null) {
          expect(item.idUserManager).toEqual(expect.any(String));
        }
        if (item.address !== undefined && item.address !== null) {
          expect(item.address).toEqual(expect.any(String));
        }
        if (item.dateOfBirth !== undefined && item.dateOfBirth !== null) {
          expect(item.dateOfBirth).toEqual(expect.any(String));
        }
        if (item.codeTemp !== undefined && item.codeTemp !== null) {
          expect(item.codeTemp).toEqual(expect.any(String));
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
    it('Should retrieve a paginated list of user filtered by multiple statuses A and I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users/findAll')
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
        'idCompany',
        'username',
        'firstName',
        'lastName',
        'identification',
        'mail',
        'phoneNumber',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.idCompany).toEqual(expect.any(String));
        expect(item.username).toEqual(expect.any(String));
        expect(item.firstName).toEqual(expect.any(String));
        expect(item.lastName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.mail).toEqual(expect.any(String));
        expect(item.phoneNumber).toEqual(expect.any(String));

        if (item.idUserManager !== undefined && item.idUserManager !== null) {
          expect(item.idUserManager).toEqual(expect.any(String));
        }
        if (item.address !== undefined && item.address !== null) {
          expect(item.address).toEqual(expect.any(String));
        }
        if (item.dateOfBirth !== undefined && item.dateOfBirth !== null) {
          expect(item.dateOfBirth).toEqual(expect.any(String));
        }
        if (item.codeTemp !== undefined && item.codeTemp !== null) {
          expect(item.codeTemp).toEqual(expect.any(String));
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
    it('Should toggle user status logically (Soft Delete / Restore)', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const userPayload = {
        idCompany: company[0].id,
        username: faker.internet.username().slice(0, 50),
        firstName: faker.person.firstName().slice(0, 100),
        lastName: faker.person.lastName().slice(0, 100),
        identification: faker.string.numeric(10),
        phoneNumber: faker.string.numeric(10),
        mail: faker.internet.email().slice(0, 100),
        dateOfBirth: faker.date.past().toISOString().split('T')[0],
        status: 'A',
        idUserManager: null,
      };

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/users/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(userPayload);

      expect(createResponse.body).toBeInstanceOf(Object);
      expect(createResponse.body).toHaveProperty('id');

      const deleteResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/users/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(deleteResponse.status).toBe(HttpStatus.OK);
      expect(deleteResponse.body.status).toEqual('I');

      const restoreResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/users/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(restoreResponse.status).toBe(HttpStatus.OK);
      expect(restoreResponse.body.status).toEqual('A');
    });
  });
});
