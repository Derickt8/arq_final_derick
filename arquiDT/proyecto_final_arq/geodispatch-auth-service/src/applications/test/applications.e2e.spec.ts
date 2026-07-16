import {Test, TestingModule} from '@nestjs/testing';
import {
    BadRequestException,
    HttpStatus,
    INestApplication,
    ValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import {faker} from '@faker-js/faker';
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm';
import {AppModule} from '../../app.module';
import {SeedService} from '../../seed/seed.service';
import {
    clearDatabase,
    expectErrorResponse,
    generateTestToken,
} from '../../../test/utils';
import {AllExceptionFilter} from '../../common/filters/http-exception.filter';
import {CompanySchema} from '../../common/schemas/company.schema';
import {UsersSchema} from '../../common/schemas/users.schema';
import {ApplicationsSchema} from '../../common/schemas/applications.schema';
import {RolesSchema} from '../../common/schemas/roles.schema';
import {UserRolesSchema} from '../../common/schemas/usersRoles.schema';
import {I18nService} from 'nestjs-i18n';
import {UsersService} from '../../users/users.service';
import {UserRolesService} from '../../user-roles/userRoles.service';
import {ApplicationsService} from '../../applications/applications.service';
import {JwtService} from '@nestjs/jwt';
import {ProvidersHttp} from '../../../providers/providers.http';
import {ModuleSchema} from '../../common/schemas/modules.schema';
import {ModulesService} from '../../modules/modules.service';
import {MenusSchema} from '../../common/schemas/menus.schema';
import {MenusService} from '../../menus/menus.service';
import {RolesService} from '../../roles/roles.service';
import {UserAuthProvidersService} from '../../user-auth-providers/user-auth-providers.service';
import {CompanyService} from '../../company/company.service';
import {UserAuthProviderSchema} from '../../common/schemas/userAuthProvider.schema';
import {FirebaseAdminProvider} from '../../../config/firebase/firebase-admin.provider';
import {LegalContentSchema} from '../../common/schemas/legalContent.schema';
import {GoogleDriveService} from '../../google-drive/google-drive.service';
import {PermissionsSchema} from '../../common/schemas/permissions.schema';
import {AuthService} from '../../auth/auth.service';
import {ICompany} from '../../common/interfaces/company.interface';
import {ApplicationsController} from '../applications.controller';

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
            controllers: [ApplicationsController],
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
    describe('POST /api/v1/applications/create (Validation Cases)', () => {
        it('Should creating an application', async () => {
            const companies = seedService.getCompanies();
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });

            expect(response.statusCode).toEqual(HttpStatus.OK);
            expect(response.body).toBeDefined();
            expect(response.body).toStrictEqual({
                id: expect.any(String),
                idCompany: expect.any(String),
                name: expect.any(String),
                alias: expect.any(String),
                description: expect.any(String),
                settings: null,
                status: expect.any(String),
                createdAt: expect.any(String),
                updatedAt: expect.any(String),
            });
        });
        it('Should not allow creating an application with a duplicate name', async () => {
            const companies = seedService.getCompanies();
            const duplicateName = faker.company.name();

            await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: duplicateName,
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });

            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: duplicateName,
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.application_found_by_name', {
                    args: {name: duplicateName},
                }),
                HttpStatus.CONFLICT,
            );
        });
        it('Should fail when name is empty', async () => {
            const companies = seedService.getCompanies();

            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: '',
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.name_not_empty'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when alias is empty', async () => {
            const companies = seedService.getCompanies();

            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: '',
                    description: faker.lorem.sentence(),
                    status: 'A',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.alias_min_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when name exceeds maximum length of 255 characters', async () => {
            const companies = seedService.getCompanies();
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: faker.string.alpha(256),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.name_max_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should fail when alias exceeds maximum length of 50 characters', async () => {
            const companies = seedService.getCompanies();
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(51).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                });
            expectErrorResponse(
                response,
                i18nService.translate('translate.alias_max_length'),
                HttpStatus.BAD_REQUEST,
            );
        });
        it('Should not allow creating an application with a duplicate alias', async () => {
            const companies = seedService.getCompanies();
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: 'Test Application',
                    alias: 'APP-001',
                    description: 'A test app',
                    status: 'A',
                });

            expectErrorResponse(
                response,
                i18nService.translate('translate.application_found_by_alias', {
                    args: {alias: 'APP-001'},
                }),
                HttpStatus.CONFLICT,
            );
        });
        it('Should creating an application with settings', async () => {
            const companies = seedService.getCompanies();
            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });
            expect(response.statusCode).toEqual(HttpStatus.OK);
            expect(response.body).toBeDefined();
        });
        it('Should retrieve a paginated list of applications filtered by a search query', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/applications/findAll')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .query({page: 1, limit: 10, search: 'HEALTH BOOK'});
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveProperty('data');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('limit');
            expect(response.body.data).toBeInstanceOf(Array);
            const expectedProperties = [
                'id',
                'idCompany',
                'company',
                'name',
                'alias',
                'description',
                'status',
                'createdAt',
                'updatedAt',
                'settings',
            ];

            for (const item of response.body.data) {
                const itemKeys = Object.keys(item);
                expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

                expect(item.id).toEqual(expect.any(String));
                expect(item.idCompany).toEqual(expect.any(String));
                expect(item.name).toEqual(expect.any(String));
                expect(item.alias).toEqual(expect.any(String));
                expect(item.description).toEqual(expect.any(String));
                expect(item.status).toEqual(expect.any(String));
                expect(item.createdAt).toEqual(expect.any(String));
                expect(item.updatedAt).toEqual(expect.any(String));

                if (item.settings !== null && item.settings !== undefined) {
                    expect(item.settings).toEqual(expect.any(Object));
                }
            }

            expect(response.body.total).toEqual(expect.any(Number));
            expect(response.body.page).toBeDefined();
            expect(response.body.limit).toBeDefined();
        });
        it('Should be able to find all applications with pagination', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/applications/findAll')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .query({page: 1, limit: 10});
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveProperty('data');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('limit');
            expect(response.body.data).toBeInstanceOf(Array);
            const expectedProperties = [
                'id',
                'idCompany',
                'company',
                'name',
                'alias',
                'description',
                'settings',
                'status',
                'createdAt',
                'updatedAt',
            ];
            for (const item of response.body.data) {
                const itemKeys = Object.keys(item);
                expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));
                expect(item.id).toEqual(expect.any(String));
                expect(item.idCompany).toEqual(expect.any(String));
                expect(item.company).toBeDefined();
                expect(item.name).toEqual(expect.any(String));
                expect(item.alias).toEqual(expect.any(String));
                expect(item.description).toEqual(expect.any(String));
                expect(item.status).toEqual(expect.any(String));
                expect(item.createdAt).toEqual(expect.any(String));
                expect(item.updatedAt).toEqual(expect.any(String));
                if (item.settings !== null && item.settings !== undefined) {
                    expect(item.settings).toEqual(expect.any(Object));
                }
            }
            expect(response.body.total).toEqual(expect.any(Number));
            expect(response.body.page).toBeDefined();
            expect(response.body.limit).toBeDefined();
        });
        it('Should retrieve a paginated list of applications filtered by a where condition status active = A', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/applications/findAll')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .query({
                    page: 1,
                    limit: 10,
                    where: JSON.stringify({status: ['A']}),
                });

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveProperty('data');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('limit');
            expect(response.body.data).toBeInstanceOf(Array);

            const expectedProperties = [
                'id',
                'idCompany',
                'name',
                'alias',
                'description',
                'status',
                'createdAt',
                'updatedAt',
                'settings',
            ];

            for (const item of response.body.data) {
                const itemKeys = Object.keys(item);
                expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

                expect(item.id).toEqual(expect.any(String));
                expect(item.idCompany).toEqual(expect.any(String));
                expect(item.name).toEqual(expect.any(String));
                expect(item.alias).toEqual(expect.any(String));
                expect(item.description).toEqual(expect.any(String));
                expect(item.status).toEqual('A');
                expect(item.createdAt).toEqual(expect.any(String));
                expect(item.updatedAt).toEqual(expect.any(String));

                if (item.settings !== null && item.settings !== undefined) {
                    expect(item.settings).toEqual(expect.any(Object));
                }
            }
            expect(response.body.total).toEqual(expect.any(Number));
            expect(response.body.page).toBeDefined();
            expect(response.body.limit).toBeDefined();
        });
        it('Should retrieve a paginated list of applications filtered by a where condition status inactive = I', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/applications/findAll')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .query({
                    page: 1,
                    limit: 10,
                    where: JSON.stringify({status: ['I']}),
                });
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveProperty('data');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('limit');
            expect(response.body.data).toBeInstanceOf(Array);

            const expectedProperties = [
                'id',
                'idCompany',
                'name',
                'alias',
                'description',
                'status',
                'createdAt',
                'updatedAt',
                'settings',
            ];

            for (const item of response.body.data) {
                const itemKeys = Object.keys(item);
                expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

                expect(item.id).toEqual(expect.any(String));
                expect(item.idCompany).toEqual(expect.any(String));
                expect(item.name).toEqual(expect.any(String));
                expect(item.alias).toEqual(expect.any(String));
                expect(item.description).toEqual(expect.any(String));
                expect(item.status).toEqual('I');
                expect(item.createdAt).toEqual(expect.any(String));
                expect(item.updatedAt).toEqual(expect.any(String));

                if (item.settings !== null && item.settings !== undefined) {
                    expect(item.settings).toEqual(expect.any(Object));
                }
            }
            expect(response.body.total).toEqual(expect.any(Number));
            expect(response.body.page).toBeDefined();
            expect(response.body.limit).toBeDefined();
        });
        it('Should retrieve a paginated list of applications filtered by a where condition status active and inactive', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/applications/findAll')
                .set('Accept', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .set('Content-Type', 'application/json')
                .query({
                    page: 1,
                    limit: 10,
                    where: JSON.stringify({status: ['A', 'I']}),
                });
            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveProperty('data');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('limit');
            expect(response.body.data).toBeInstanceOf(Array);
            const expectedProperties = [
                'id',
                'idCompany',
                'name',
                'alias',
                'description',
                'status',
                'createdAt',
                'updatedAt',
                'settings',
            ];
            for (const item of response.body.data) {
                const itemKeys = Object.keys(item);
                expect(itemKeys).toEqual(expect.arrayContaining(expectedProperties));

                expect(item.id).toEqual(expect.any(String));
                expect(item.idCompany).toEqual(expect.any(String));
                expect(item.name).toEqual(expect.any(String));
                expect(item.alias).toEqual(expect.any(String));
                expect(item.description).toEqual(expect.any(String));
                expect(['A', 'I']).toContain(item.status);
                expect(item.createdAt).toEqual(expect.any(String));
                expect(item.updatedAt).toEqual(expect.any(String));

                if (item.settings !== null && item.settings !== undefined) {
                    expect(item.settings).toEqual(expect.any(Object));
                }
            }
            expect(response.body.total).toEqual(expect.any(Number));
            expect(response.body.page).toBeDefined();
            expect(response.body.limit).toBeDefined();
        });
        it('Should updating an application', async () => {
            const companies: ICompany[] = seedService.getCompanies();

            const response: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });

            expect(response.statusCode).toEqual(HttpStatus.OK);
            expect(response.body).toBeDefined();

            const responseUpdate: any = await request(app.getHttpServer())
                .put(`/api/v1/applications/update/${response.body.id}`)
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });

            expect(responseUpdate.statusCode).toEqual(HttpStatus.OK);
            expect(responseUpdate.body).toBeDefined();
        });
        it('Should update an existing application', async () => {
            const companies: ICompany[] = seedService.getCompanies();

            const responseCreated1: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });

            expect(responseCreated1.body).toHaveProperty('id');

            const responseCreated2: any = await request(app.getHttpServer())
                .post('/api/v1/applications/create')
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: faker.string.alpha(6).toUpperCase(),
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });

            expect(responseCreated2.body).toHaveProperty('id');

            const responseUpdate: any = await request(app.getHttpServer())
                .put(`/api/v1/applications/update/${responseCreated2.body.id}`)
                .set('Accept', 'application/json')
                .set('Content-Type', 'application/json')
                .set('Authorization', `Bearer ${generateTestToken()}`)
                .send({
                    idCompany: companies[0].id,
                    name: faker.company.name(),
                    alias: responseCreated1.body.alias,
                    description: faker.lorem.sentence(),
                    status: 'A',
                    settings: {
                        version: faker.system.semver(),
                        owner: faker.person.fullName(),
                        createdAt: faker.date.past(),
                    },
                });

            expectErrorResponse(
                responseUpdate,
                i18nService.translate('translate.application_found_by_alias', {
                    args: {alias: responseCreated1.body.alias},
                }),
                HttpStatus.CONFLICT,
            );
        });
    });
});