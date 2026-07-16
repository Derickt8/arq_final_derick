import { NestApplication, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { IEnvironment } from './common/interfaces/environment.interface';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionFilter } from './common/filters/http-exception.filter';
import { TimeoutInterceptors } from './common/interceptors/timeout.interceptors';
import { I18nMiddleware } from 'nestjs-i18n';
import { ConfigService } from '@nestjs/config';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const logger = new Logger('GeoDispatch Address Service');
  const app = await NestFactory.create(AppModule);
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
    .setTitle("GeoDispatch Address Service")
    .setDescription("Address and geofencing management service.")
    .setVersion("1.0.0")
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      name: "JWT",
      in: "header",
    })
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
  
  // Ensure we use port 4000 as configured
  const port = setupApi.port || 4000;
  await app.listen(port);
  logger.log(`Address Service is running on port ${port} (HTTP)`);
}

bootstrap();
