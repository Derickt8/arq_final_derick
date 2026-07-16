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
import { CompanyController } from '../company.controller';
import { AuthService } from '../../auth/auth.service';
import { ICompany } from '../../common/interfaces/company.interface';

describe('Company e2e (Full Coverage)', () => {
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
      controllers: [CompanyController],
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
  describe('POST /api/v1/company (Validation Cases)', () => {
    it('Should create a new company successfully', async () => {
      const company = {
        businessName: faker.company.name(),
        identification: faker.string.numeric(10),
        address: faker.location.streetAddress(),
        mobile: faker.string.numeric(10),
        phone: faker.string.numeric(10),
        mail: faker.internet.email(),
        web: faker.internet.url(),
        facebook: faker.internet.url(),
        instagram: faker.internet.url(),
        twitter: faker.internet.url(),
        pathLogo: faker.internet.url(),
        status: 'A',
      };

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(company);

      expect(response.status).toBe(HttpStatus.OK);
      expect(response.body).toBeInstanceOf(Object);
      expect(response.body).toHaveProperty('id');
      expect(response.body.businessName).toEqual(company.businessName);
    });
    it('Should not create when businessName is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: '',
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.businessName_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when businessName exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(256),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.businessName_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(9),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.identificationCompany_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(14),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.identificationCompany_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification is not a numeric', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.alpha(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.identification_not_numeric'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when address is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: '',
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.address_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when address exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.string.alpha(501),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.address_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mobile not have the minimum number of characters', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(9),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.mobile_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mobile exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(16),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.mobile_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when phone not have the minimum number of characters', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(6),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.phone_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when phone exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(16),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.phone_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mail is empty', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: '',
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.mail_min_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when mail exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(16),
          mail: `${faker.string.alpha(141)}@domain.com`,
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.mail_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when web exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: `https://www.example.com/${faker.string.alpha(237)}`,
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.web_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when facebook exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: `https://www.facebook.com/${faker.string.alpha(237)}`,
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.facebook_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when instagram exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: `https://www.instagram.com/${faker.string.alpha(237)}`,
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.instagram_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when twitter exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: `https://www.twitter.com/${faker.string.alpha(237)}`,
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.twitter_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when pathLogo exceeds maximum length', async () => {
      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: `https://www.example.com/${faker.string.alpha(237)}`,
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.pathLogo_max_length'),
        HttpStatus.BAD_REQUEST,
      );
    });
    it('Should not create when identification is used', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(),
          identification: company[0].identification,
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.company_found_by_identification', {
          args: {
            identification: company[0].identification,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should not create when mail is used', async () => {
      const company: ICompany[] = seedService.getCompanies();

      const response: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.string.alpha(10),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: company[0].mail,
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });
      expectErrorResponse(
        response,
        i18nService.translate('translate.company_found_by_mail', {
          args: {
            mail: company[0].mail,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should allow update', async () => {
      const companies: ICompany[] = seedService.getCompanies();
      const companyToUpdate = companies[0];

      const response: any = await request(app.getHttpServer())
        .put(`/api/v1/company/update/${companyToUpdate.id}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.company.name(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });

      expect(response.statusCode).toEqual(HttpStatus.OK);
      expect(response.body).toBeDefined();
    });
    it('Should not update when identification is already used by another company', async () => {
      const companies: ICompany[] = seedService.getCompanies();
      const companyFromSeed = companies[0];

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.company.name(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });

      const newCompanyId = createResponse.body.id;

      const updateResponse: any = await request(app.getHttpServer())
        .put(`/api/v1/company/update/${newCompanyId}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.company.name(),
          identification: companyFromSeed.identification,
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });

      expectErrorResponse(
        updateResponse,
        i18nService.translate('translate.company_found_by_identification', {
          args: {
            identification: companyFromSeed.identification,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should not update when mail is already used by another company', async () => {
      const companies: ICompany[] = seedService.getCompanies();
      const companyFromSeed = companies[0];

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.company.name(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: faker.internet.email(),
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });

      const newCompanyId = createResponse.body.id;

      const updateResponse: any = await request(app.getHttpServer())
        .put(`/api/v1/company/update/${newCompanyId}`)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .set('Content-Type', 'application/json')
        .send({
          businessName: faker.company.name(),
          identification: faker.string.numeric(10),
          address: faker.location.streetAddress(),
          mobile: faker.string.numeric(10),
          phone: faker.string.numeric(10),
          mail: companyFromSeed.mail,
          web: faker.internet.url(),
          facebook: faker.internet.url(),
          instagram: faker.internet.url(),
          twitter: faker.internet.url(),
          pathLogo: faker.internet.url(),
          status: 'A',
        });

      expectErrorResponse(
        updateResponse,
        i18nService.translate('translate.company_found_by_mail', {
          args: {
            mail: companyFromSeed.mail,
          },
        }),
        HttpStatus.CONFLICT,
      );
    });
    it('Should retrieve a paginated list of companies filtered by a where condition status active = A', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/company/findAll')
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
        'businessName',
        'identification',
        'address',
        'mobile',
        'phone',
        'mail',
        'web',
        'facebook',
        'instagram',
        'twitter',
        'pathLogo',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.businessName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.address).toEqual(expect.any(String));
        expect(item.mobile === null ? null : expect.any(String)).toEqual(
          item.mobile,
        );
        expect(item.phone === null ? null : expect.any(String)).toEqual(
          item.phone,
        );
        expect(item.mail).toEqual(expect.any(String));
        expect(item.web === null ? null : expect.any(String)).toEqual(item.web);
        expect(item.facebook === null ? null : expect.any(String)).toEqual(
          item.facebook,
        );
        expect(item.instagram === null ? null : expect.any(String)).toEqual(
          item.instagram,
        );
        expect(item.twitter === null ? null : expect.any(String)).toEqual(
          item.twitter,
        );
        expect(item.pathLogo === null ? null : expect.any(String)).toEqual(
          item.pathLogo,
        );
        expect(item.status).toEqual('A');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });
    it('Should retrieve a paginated list of companies filtered by a where condition status inactive = I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/company/findAll')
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
        'businessName',
        'identification',
        'address',
        'mobile',
        'phone',
        'mail',
        'web',
        'facebook',
        'instagram',
        'twitter',
        'pathLogo',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.businessName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.address).toEqual(expect.any(String));
        expect(item.mobile).toEqual(expect.any(String));
        expect(item.phone).toEqual(expect.any(String));
        expect(item.mail).toEqual(expect.any(String));
        expect(item.web).toEqual(expect.any(String));
        expect(item.facebook).toEqual(expect.any(String));
        expect(item.instagram).toEqual(expect.any(String));
        expect(item.twitter).toEqual(expect.any(String));
        expect(item.pathLogo).toEqual(expect.any(String));
        expect(item.status).toEqual('I');
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });
    it('Should retrieve a paginated list of companies filtered by multiple statuses A and I', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/company/findAll')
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
        'businessName',
        'identification',
        'address',
        'mobile',
        'phone',
        'mail',
        'web',
        'facebook',
        'instagram',
        'twitter',
        'pathLogo',
        'status',
        'createdAt',
        'updatedAt',
      ];

      for (const item of response.body.data) {
        const itemKeys = Object.keys(item);
        expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

        expect(item.id).toEqual(expect.any(String));
        expect(item.businessName).toEqual(expect.any(String));
        expect(item.identification).toEqual(expect.any(String));
        expect(item.address).toEqual(expect.any(String));
        expect(item.mobile === null ? null : expect.any(String)).toEqual(
          item.mobile,
        );
        expect(item.phone === null ? null : expect.any(String)).toEqual(
          item.phone,
        );
        expect(item.mail).toEqual(expect.any(String));
        expect(item.web === null ? null : expect.any(String)).toEqual(item.web);
        expect(item.facebook === null ? null : expect.any(String)).toEqual(
          item.facebook,
        );
        expect(item.instagram === null ? null : expect.any(String)).toEqual(
          item.instagram,
        );
        expect(item.twitter === null ? null : expect.any(String)).toEqual(
          item.twitter,
        );
        expect(item.pathLogo === null ? null : expect.any(String)).toEqual(
          item.pathLogo,
        );
        expect(['A', 'I']).toContain(item.status);
        expect(item.createdAt).toEqual(expect.any(String));
        expect(item.updatedAt).toEqual(expect.any(String));
      }

      expect(response.body.total).toEqual(expect.any(Number));
      expect(response.body.page).toEqual(expect.any(Number));
      expect(response.body.limit).toEqual(expect.any(Number));
      expect(response.status).toBe(HttpStatus.OK);
    });
    it('Should toggle company status logically (Soft Delete / Restore)', async () => {
      const company = {
        businessName: faker.company.name(),
        identification: faker.string.numeric(10),
        address: faker.location.streetAddress(),
        mobile: faker.string.numeric(10),
        phone: faker.string.numeric(10),
        mail: faker.internet.email(),
        web: faker.internet.url(),
        facebook: faker.internet.url(),
        instagram: faker.internet.url(),
        twitter: faker.internet.url(),
        pathLogo: faker.internet.url(),
        status: 'A',
      };

      const createResponse: any = await request(app.getHttpServer())
        .post('/api/v1/company/create')
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(company);

      expect(createResponse.body).toBeInstanceOf(Object);
      expect(createResponse.body).toHaveProperty('id');

      const deleteResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/company/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(deleteResponse.status).toBe(HttpStatus.OK);
      expect(deleteResponse.body.status).toEqual('I');

      const restoreResponse: any = await request(app.getHttpServer())
        .delete(`/api/v1/company/delete/${createResponse.body.id}`)
        .set('Accept', 'application/json')
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${generateTestToken()}`);

      expect(restoreResponse.status).toBe(HttpStatus.OK);
      expect(restoreResponse.body.status).toEqual('A');
    });

  });
});
