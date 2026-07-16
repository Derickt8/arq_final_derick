import { NestApplication, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const logger = new Logger('GeoDispatch API Gateway');
  
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  app.use(bodyParser.json({ limit: '200mb' }));
  app.use(bodyParser.urlencoded({ limit: '200mb', extended: true }));
  
  app.enableCors({
    origin: '*',
  });

  const options = new DocumentBuilder()
    .setTitle("GeoDispatch API Gateway")
    .setDescription(
      `
## GeoDispatch Central API Gateway

This gateway consolidates and proxies REST APIs for the GeoDispatch ecosystem.

### Routing Table
| Service | API Route | Target Microservice |
| :--- | :--- | :--- |
| **Auth Service** | \`/api/v1/auth/*\` | geodispatch-auth-service (Port 3070) |
| **Order Service** | \`/api/v1/orders/*\` | geodispatch-order-service (Port 3080) |
| **Address Service** | \`/api/v1/addresses/*\` | geodispatch-address-service (Port 4000) |
`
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
    .build();

  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { filter: true },
  });

  // Run on port 3000 as API Gateway
  const port = 3000;
  await app.listen(port);
  logger.log(`API Gateway is running on port ${port} (HTTP)`);
  logger.log(`Swagger documentation is available at http://localhost:${port}/api/docs`);
}

bootstrap();
