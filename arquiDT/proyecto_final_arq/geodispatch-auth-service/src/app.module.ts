import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import configurations from '../config/configurations';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { IEnvironment } from './common/interfaces/environment.interface';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { I18nModule, QueryResolver } from 'nestjs-i18n';
import { CompanyModule } from './company/company.module';
import { UsersModule } from './users/users.module';
import { ModulesModule } from './modules/modules.module';
import { MenusModule } from './menus/menus.module';
import { ApplicationsModule } from './applications/applications.module';
import { RolesModule } from './roles/roles.module';
import { UserRolesModule } from './user-roles/userRoles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { UserAuthProvidersModule } from './user-auth-providers/user-auth-providers.module';
import { UserMobileVerificationModule } from './user-mobile-verification/user-mobile-verification.module';
import { GoogleDriveModule } from './google-drive/google-drive.module';

@Module({
  imports: [
    PassportModule,
    I18nModule.forRoot({
      fallbackLanguage: 'es',
      loaderOptions: {
        path: 'locales/',
        watch: true,
      },
      resolvers: [new QueryResolver(['lang'])],
    }),
    ConfigModule.forRoot({
      envFilePath: (() => {
        const envFileMapping: Record<string, string> = {
          staging: 'config/environment/.env.staging',
          development: 'config/environment/.env.development',
          production: 'config/environment/.env.production',
        };
        return envFileMapping[process.env.ENVIRONMENT as string];
      })(),
      isGlobal: true,
      load: [configurations],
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
        entities: [__dirname + '/**/*.schema{.ts,.js}'],
        migrations: ['dist/migrations/*.js'],
        synchronize: false,
        logging: process.env.ENVIRONMENT !== 'production' ? 'all' : ['error'],
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    CompanyModule,
    UsersModule,
    ApplicationsModule,
    ModulesModule,
    MenusModule,
    RolesModule,
    UserRolesModule,
    PermissionsModule,
    UserAuthProvidersModule,
    UserMobileVerificationModule,
    GoogleDriveModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
