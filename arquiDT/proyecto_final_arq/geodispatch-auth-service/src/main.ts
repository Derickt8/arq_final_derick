import {NestApplication, NestFactory} from '@nestjs/core';
import {AppModule} from './app.module';
import {BadRequestException, Logger, ValidationPipe} from '@nestjs/common';
import {IEnvironment} from './common/interfaces/environment.interface';
import {DocumentBuilder, SwaggerModule} from '@nestjs/swagger';
import {AllExceptionFilter} from './common/filters/http-exception.filter';
import {TimeoutInterceptors} from './common/interceptors/timeout.interceptors';
import {I18nMiddleware} from 'nestjs-i18n';
import {ConfigService} from '@nestjs/config';
import * as fs from 'fs';
import * as bodyParser from 'body-parser';

async function bootstrap() {
    let app: NestApplication;
    const logger = new Logger('Nest Application Api Core System Support');
    const baseSwaggerServer =
        process.env.ENVIRONMENT === 'production'
            ? '/api-poa'
            : process.env.ENVIRONMENT === 'staging'
                ? '/api-poa-staging'
                : '/';
    logger.log(`Environment is ${process.env.ENVIRONMENT}`);
    if (
        process.env.ENVIRONMENT === 'production' ||
        process.env.ENVIRONMENT === 'staging'
    ) {
        const privateKey = fs.readFileSync(
            `${process.env.PRIVATE_KEY_SSL}`,
            'utf8',
        );
        const certificate = fs.readFileSync(
            `${process.env.CERTIFICATE_SSL}`,
            'utf8',
        );
        const ca = fs.readFileSync(
            `${process.env.CA_SSL}`,
            'utf8',
        );
        const httpsOptions = {
            key: privateKey,
            cert: certificate,
            ca: ca,
        };
        app = await NestFactory.create(AppModule, {
            httpsOptions,
        });
        app.use(bodyParser.json({limit: '200mb'}));
        app.use(bodyParser.urlencoded({limit: '200mb', extended: true}));
        app.enableCors({
            origin: '*',
        });
        const configService = app.get(ConfigService);
        app.useGlobalInterceptors(new TimeoutInterceptors(configService));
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
        const options = new DocumentBuilder()
            .setTitle('API CSS - Core System Support')
            .setDescription(
                `
## 📜 Core System Support (CSS) Documentation

**Key Features:** - **Core Entity Management:** Companies, applications, and modules (creation, update, and query).  
- **User & Access Control:** Management of users, roles, and profile-based access control.  
- **API Exposure:** Provision of critical functionalities through well-defined APIs.  
- **BSS/OSS Integration:** Integration with other BSS/OSS components, ensuring operational consistency and change management efficiency.  

### Functional Modules
| Module | URL Prefix | Description |
| :--- | :--- | :--- |
| **Global** | / | Health checks and base services. |
| **Companies** | /api/v1/company | Business entity administration. |
| **Users** | /api/v1/users | User and profile management. |
| **Roles** | /api/v1/roles | Role definition and administration. |
| **Permissions** | /api/v1/permissions | Resource-level permission management (CRUD). |
| **Roles_by_user** | /api/v1/user-roles | Assignment and management of roles to specific users. |
| **Applications** | /api/v1/applications | Definition of external applications that use the CSS. |
| **Modules** | /api/v1/modules | Definition and management of functional modules. |
| **Module Types** | /api/v1/module-types | Classification or types of modules. |
`,
            )
            .setVersion('1.0.0')
            .addBearerAuth(
                {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    name: 'Authorization',
                    description: 'Ingresar token JWT',
                    in: 'header',
                },
                'bearer',
            )
            .addServer(baseSwaggerServer, `${process.env.ENVIRONMENT} environment`)
            .build();
        const document = SwaggerModule.createDocument(app, options);
        SwaggerModule.setup('api/docs', app, document, {
            swaggerOptions: {filter: true},
        });
        const setupApi = configService.get<IEnvironment>(
            'environments',
            {} as IEnvironment,
        )?.api;
        app.use(I18nMiddleware);
        await app.listen(setupApi.port);
        logger.log(
            `Application is running with HTTPS on port ${await app.getUrl()}`,
        );
    } else {
        app = await NestFactory.create(AppModule);
        const configService = app.get(ConfigService);
        app.useGlobalInterceptors(new TimeoutInterceptors(configService));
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

        app.use(bodyParser.json({limit: '200mb'}));
        app.use(bodyParser.urlencoded({limit: '200mb', extended: true}));
        app.enableCors({
            origin: '*',
        });
        const options = new DocumentBuilder()
            .setTitle('API CSS - Core System Support')
            .setDescription(
                `
## 📜 Core System Support (CSS) Documentation

**Key Features:** - **Core Entity Management:** Companies, applications, and modules (creation, update, and query).  
- **User & Access Control:** Management of users, roles, and profile-based access control.  
- **API Exposure:** Provision of critical functionalities through well-defined APIs.  
- **BSS/OSS Integration:** Integration with other BSS/OSS components, ensuring operational consistency and change management efficiency.  

### Functional Modules
| Module | URL Prefix | Description |
| :--- | :--- | :--- |
| **Global** | / | Health checks and base services. |
| **Companies** | /api/v1/company | Business entity administration. |
| **Users** | /api/v1/users | User and profile management. |
| **Roles** | /api/v1/roles | Role definition and administration. |
| **Permissions** | /api/v1/permissions | Resource-level permission management (CRUD). |
| **Roles_by_user** | /api/v1/user-roles | Assignment and management of roles to specific users. |
| **Applications** | /api/v1/applications | Definition of external applications that use the CSS. |
| **Modules** | /api/v1/modules | Definition and management of functional modules. |
| **Module Types** | /api/v1/module-types | Classification or types of modules. |
`,
            )
            .setVersion('1.0.0')
            .addBearerAuth(
                {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    name: 'Authorization',
                    description: 'Ingresar token JWT',
                    in: 'header',
                },
                'bearer',
            )
            .addServer(baseSwaggerServer, `${process.env.ENVIRONMENT} environment`)
            .build();

        const document = SwaggerModule.createDocument(app, options);
        SwaggerModule.setup('api/docs', app, document, {
            swaggerOptions: {filter: true},
        });
        const setupApi = configService.get<IEnvironment>(
            'environments',
            {} as IEnvironment,
        ).api;
        app.use(I18nMiddleware);
        await app.listen(setupApi.port);
        logger.log(
            `Application is running with HTTP on port ${await app.getUrl()}`,
        );
    }
}

bootstrap();
