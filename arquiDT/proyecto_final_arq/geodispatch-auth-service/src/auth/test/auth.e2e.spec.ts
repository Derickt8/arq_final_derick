import {Test, TestingModule} from '@nestjs/testing';
import {BadRequestException, HttpStatus, INestApplication, ValidationPipe} from '@nestjs/common';
import request from 'supertest';
import {faker} from '@faker-js/faker';
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm';
import {AppModule} from '../../app.module';
import {SeedService} from '../../seed/seed.service';
import {
    clearDatabase,
    expectErrorResponse,
    generateExpiredToken,
    generateInvalidSignatureToken, generateTestToken
} from '../../../test/utils';
import {AllExceptionFilter} from '../../common/filters/http-exception.filter';
import {CompanySchema} from '../../common/schemas/company.schema';
import {UsersSchema} from '../../common/schemas/users.schema';
import {ApplicationsSchema} from '../../common/schemas/applications.schema';
import {RolesSchema} from '../../common/schemas/roles.schema';
import {UserRolesSchema} from '../../common/schemas/usersRoles.schema';
import {I18nService} from 'nestjs-i18n';
import {AuthController} from '../auth.controller';
import {AuthService} from '../auth.service';
import {UsersService} from '../../users/users.service';
import {UserRolesService} from '../../user-roles/userRoles.service';
import {ApplicationsService} from '../../applications/applications.service';
import {JwtService} from '@nestjs/jwt';
import {ProvidersHttp} from '../../../providers/providers.http';
import {ModuleSchema} from '../../common/schemas/modules.schema';
import {ModulesService} from '../../modules/modules.service';
import {MenusSchema} from '../../common/schemas/menus.schema';
import {MenusService} from '../../menus/menus.service';
import {RolesService} from "../../roles/roles.service";
import {UserAuthProvidersService} from "../../user-auth-providers/user-auth-providers.service";
import {CompanyService} from "../../company/company.service";
import {UserAuthProviderSchema} from "../../common/schemas/userAuthProvider.schema";
import {FirebaseAdminProvider} from "../../../config/firebase/firebase-admin.provider";
import {LegalContentSchema} from "../../common/schemas/legalContent.schema";
import {GoogleDriveService} from "../../google-drive/google-drive.service";
import {PermissionsSchema} from "../../common/schemas/permissions.schema";


describe('Auth e2e (Full Coverage)', () => {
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
            controllers: [AuthController],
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
                GoogleDriveService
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

                        return constraints[0]; // 👈 solo el primer error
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
    describe('POST /api/v1/auth/signing (Validation Cases)', () => {
        it('Should fail when alias is empty', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    alias: '',
                    identification: faker.string.numeric(10),
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.alias_min_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when alias exceeds maximum length', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    alias: faker.string.alpha(51),
                    identification: faker.string.numeric(10),
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.alias_max_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when identification is empty', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    identification: '',
                    password: faker.internet.password(),
                    alias: faker.string.alpha(6).toUpperCase(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.identification_min_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when identification exceeds maximum length', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    alias: faker.string.alpha(50),
                    identification: faker.string.numeric(11),
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.identification_max_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when password is empty', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    alias: faker.string.alpha(50),
                    identification: faker.string.numeric(10),
                    password: '',
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.password_min_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when password exceeds maximum length', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .send({
                    identification: faker.string.alpha(10),
                    password: faker.string.alphanumeric(51),
                    alias: faker.string.alpha(50).toUpperCase(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.password_max_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when application does not exist', async () => {
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: faker.string.alpha(10).toUpperCase(),
                    identification: faker.string.numeric(10),
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.application_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when user does not exist', async () => {
            const application = seedService.getApplications()[0];
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: faker.string.numeric(10),
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.user_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when user is inactive', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers().find(u => u.status === 'I');
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user?.identification,
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.user_inactive'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when local provider does not exist', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: 'APP-001',
                    identification: '1800000001',
                    password: faker.internet.password(),
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.user_auth_provider_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when password is invalid', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: 'APP-001',
                    identification: '1723304356',
                    password: faker.internet.password(),
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.password_invalid'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when provider is inactive', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: 'APP-001',
                    identification: '1800000002',
                    password: 'test123',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.provider_inactive'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when role is not found', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[0];
            await app.get(getRepositoryToken(UserRolesSchema)).delete({ idUser: user.id });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user.identification,
                    password: 'jfonseca',
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.role_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when role has no permissions', async () => {
            const user = seedService.getUsers()[4];
            const application = seedService.getApplications()[0];
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user.identification,
                    password: 'test123',
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.role_without_permissions'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when application has no menus', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[5];

            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user.identification,
                    password: 'test123',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.menu_not_found_for_user'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should sign in successfully', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[6];
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user.identification,
                    password: 'test123',
                });
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toEqual({
                accessToken: expect.any(String),
                user: {
                    id: expect.any(String),
                    sub: expect.any(String),
                    username: expect.any(String),
                    name: expect.any(String),
                    firstName: expect.any(String),
                    lastName: expect.any(String),
                    email: expect.any(String),
                    birthday: expect.any(String),
                    identification: expect.any(String),
                    phoneNumber: expect.any(String),
                    idUserManager: null,
                    avatar: expect.any(String),
                    status: expect.any(String),
                    company: expect.any(Object),
                },
                application: {
                    id: expect.any(String),
                    alias: expect.any(String),
                    name: expect.any(String),
                    settings: expect.any(Object),
                },
                role: {
                    id: expect.any(String),
                    name: expect.any(String),
                    description: expect.any(String),
                },
                menu: expect.any(Array),
            });
            expect(response.body.accessToken.split('.')).toHaveLength(3);
            expect(response.body.menu.length).toBeGreaterThan(0);
            response.body.menu.forEach((menu: any) => {
                expect(menu).toEqual(
                    expect.objectContaining({
                        id: expect.any(String),
                        idModule: expect.any(String),
                        label: expect.any(String),
                        alias: expect.any(String),
                        action: expect.any(Array),
                        idParentMenu: null,
                        children: expect.any(Array),
                    }),
                );
                if (menu.module) {
                    expect(menu.module).toEqual(
                        expect.objectContaining({
                            id: expect.any(String),
                            name: expect.any(String),
                            alias: expect.any(String),
                        }),
                    );
                }
            });
        });
    });
    describe('POST /api/v1/auth/validate-token (Validation Cases)', () => {
        it('Should fail when token is invalid', async () => {
            const invalidToken = generateInvalidSignatureToken({
                sub: seedService.getUsers()[6].id,
                app: seedService.getApplications()[0].id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: invalidToken,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.invalid_token'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should fail when token is expired', async () => {
            const expiredToken = generateExpiredToken({
                sub: seedService.getUsers()[6].id,
                app: seedService.getApplications()[0].id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: expiredToken,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.token_expired'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should fail when user does not exist', async () => {
            const token = generateTestToken({
                sub: faker.string.uuid(),
                app: seedService.getApplications()[0].id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.user_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when user is inactive', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers().find((u) => u.status === 'I');
            const token = generateTestToken({
                sub: user?.id,
                app: application.id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.user_inactive'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should fail when application does not exist', async () => {
            const user = seedService.getUsers()[6];
            const token = generateTestToken({
                sub: user.id,
                app: faker.string.uuid(),
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.application_not_found'),
                HttpStatus.NOT_FOUND,
            );
        });
        it('Should fail when role is not found', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[6];
            await app.get(getRepositoryToken(UserRolesSchema)).delete({
                idUser: user.id,
            });
            const token = generateTestToken({
                sub: user.id,
                app: application.id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.role_not_found'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should fail when role has no permissions', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[4];
            const token = generateTestToken({
                sub: user.id,
                app: application.id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.role_not_found'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should fail when application has no menus', async () => {
            const application = seedService
                .getApplications()
                .find(app => app.alias === 'APP-004');
            const user = seedService.getUsers()[6];
            const token = generateTestToken({
                sub: user.id,
                app: application!.id,
            });
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: token,
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.role_not_found'),
                HttpStatus.UNAUTHORIZED,
            );
        });
        it('Should validate token successfully', async () => {
            const application = seedService.getApplications()[0];
            const user = seedService.getUsers()[6];
            const loginResponse = await request(app.getHttpServer())
                .post('/api/v1/auth/signing')
                .send({
                    alias: application.alias,
                    identification: user.identification,
                    password: 'test123',
                });
            expect(loginResponse.status).toBe(HttpStatus.OK);
            expect(loginResponse.body.accessToken).toEqual(expect.any(String));
            const response = await request(app.getHttpServer())
                .post('/api/v1/auth/validate-token')
                .send({
                    accessToken: loginResponse.body.accessToken,
                });
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toEqual({
                accessToken: expect.any(String),
                user: {
                    id: expect.any(String),
                    sub: expect.any(String),
                    username: expect.any(String),
                    name: expect.any(String),
                    firstName: expect.any(String),
                    lastName: expect.any(String),
                    email: expect.any(String),
                    birthday: expect.any(String),
                    identification: expect.any(String),
                    phoneNumber: expect.any(String),
                    idUserManager: null,
                    avatar: expect.any(String),
                    status: expect.any(String),
                    company: expect.any(Object),
                },
                application: {
                    id: expect.any(String),
                    alias: expect.any(String),
                    name: expect.any(String),
                    settings: expect.any(Object),
                },
                role: {
                    id: expect.any(String),
                    name: expect.any(String),
                    description: expect.any(String),
                },
                menu: expect.any(Array),
            });
            expect(response.body.accessToken.split('.')).toHaveLength(3);
            expect(response.body.menu.length).toBeGreaterThan(0);
            response.body.menu.forEach((menu: any) => {
                expect(menu).toEqual(
                    expect.objectContaining({
                        id: expect.any(String),
                        idModule: expect.any(String),
                        label: expect.any(String),
                        alias: expect.any(String),
                        action: expect.any(Array),
                        idParentMenu: null,
                        children: expect.any(Array),
                    }),
                );
                if (menu.module) {
                    expect(menu.module).toEqual(
                        expect.objectContaining({
                            id: expect.any(String),
                            name: expect.any(String),
                            alias: expect.any(String),
                        }),
                    );
                }
            });
        });
    })
});
