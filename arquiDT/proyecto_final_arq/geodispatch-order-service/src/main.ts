import { NestApplication, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { IEnvironment } from './common/interfaces/environment.interface';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionFilter } from './common/filters/http-exception.filter';
import { TimeoutInterceptors } from './common/interceptors/timeout.interceptors';
import { I18nMiddleware } from 'nestjs-i18n';
import { ConfigService } from '@nestjs/config';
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
    app.use(bodyParser.json({ limit: '200mb' }));
    app.use(bodyParser.urlencoded({ limit: '200mb', extended: true }));
    app.enableCors({
      origin: '*',
    });
    const configService = app.get(ConfigService);
    app.useGlobalInterceptors(new TimeoutInterceptors(configService));
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalPipes(new ValidationPipe());
    const options = new DocumentBuilder()
      .setTitle("Address API — Service Customer")
      .setDescription(
        `
## Service Customer — Address

Addresses microservice for **delivery and billing**: create, read, update, and soft-delete.

### Exposed modules
| Module | Prefix | Description |
| :--- | :--- | :--- |
| **Root** | / | Basic service health check. |
| **Address** | /api/v1/address | User-linked address management. |
`
        ,
      )
      .setVersion("1.0.0")
      .addBearerAuth({
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        name: "JWT",
        description: "Enter JWT token",
        in: "header",
      })
      .addServer(baseSwaggerServer, `${process.env.ENVIRONMENT} environment`)
      .build();
    const document = SwaggerModule.createDocument(app, options);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: { filter: true },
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
    app.useGlobalPipes(new ValidationPipe());

    app.use(bodyParser.json({ limit: '200mb' }));
    app.use(bodyParser.urlencoded({ limit: '200mb', extended: true }));
    app.enableCors({
      origin: '*',
    });
    const options = new DocumentBuilder()
      .setTitle("Address API — Service Customer")
      .setDescription(
        `
## Service Customer — Address

Addresses microservice for **delivery and billing**: create, read, update, and soft-delete.

### Exposed modules
| Module | Prefix | Description |
| :--- | :--- | :--- |
| **Root** | / | Basic service health check. |
| **Address** | /api/v1/address | User-linked address management. |
`,
      )
      .setVersion("1.0.0")
      .addBearerAuth({
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        name: "JWT",
        description: "Enter JWT token",
        in: "header",
      })
      .addServer(baseSwaggerServer, `${process.env.ENVIRONMENT} environment`)
      .build();

    const document = SwaggerModule.createDocument(app, options);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: { filter: true },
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
