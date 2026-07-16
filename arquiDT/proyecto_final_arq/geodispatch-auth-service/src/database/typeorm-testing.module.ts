import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configurations from '../../config/configurations';
import { IEnvironment } from '../common/interfaces/environment.interface';
import { CompanySchema } from '../common/schemas/company.schema';
import { UsersSchema } from '../common/schemas/users.schema';
import * as path from 'path';
import { UserRolesSchema } from '../common/schemas/usersRoles.schema';
import { RolesSchema } from '../common/schemas/roles.schema';
import { ApplicationsSchema } from '../common/schemas/applications.schema';
import { ModuleSchema } from '../common/schemas/modules.schema';
import { PermissionsSchema } from '../common/schemas/permissions.schema';
import { MenusSchema } from '../common/schemas/menus.schema';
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
        entities: [CompanySchema, UsersSchema, UserRolesSchema, RolesSchema, ApplicationsSchema, ModuleSchema, PermissionsSchema, MenusSchema],
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: true,
        logging: ['error'],
      }),
      inject: [ConfigService],
    }),
  ],
})
export class TypeOrmTestingModule {}
