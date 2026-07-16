import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configurations from '../../config/configurations';
import { IEnvironment } from '../common/interfaces/environment.interface';
import * as path from 'path';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configurations],
      envFilePath: [
        path.resolve(
          process.cwd(),
          `config/testing/.env.testing.${process.env.ENVIRONMENT}`,
        ),
      ],
    }),
    TypeOrmModule.forRootAsync({
      imports: undefined,
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.host,
        port: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.port,
        username: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.username,
        password: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.password,
        database: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.database,
        schema: configService.get<IEnvironment>(
          'environments',
          {} as IEnvironment,
        ).databases.postgres.schema,
        entities: [],
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: true,
        logging: ['error'],
      }),
      inject: [ConfigService],
    }),
  ],
})
export class TypeOrmTestingModule {}
