import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "@nestjs/config";
import configurations from "../config/configurations";
import { PassportModule } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { IEnvironment } from "./common/interfaces/environment.interface";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nModule, QueryResolver } from "nestjs-i18n";
import { AddressModule } from "./address/address.module";
import { AuthModule } from "./auth/auth.module";
import { webcrypto } from "node:crypto";

if (typeof globalThis.crypto === "undefined") {
  Object.defineProperty(globalThis, "crypto", {
    value: webcrypto,
    writable: false,
    configurable: true,
  });
}

@Module({
  imports: [
    PassportModule,
    I18nModule.forRoot({
      fallbackLanguage: "es",
      loaderOptions: {
        path: "locales/",
        watch: true,
      },
      resolvers: [new QueryResolver(["lang"])],
    }),
    ConfigModule.forRoot({
      envFilePath: (() => {
        const envFileMapping: Record<string, string> = {
          staging: "config/environment/.env.staging",
          development: "config/environment/.env.development",
          production: "config/environment/.env.production",
        };
        return envFileMapping[process.env.ENVIRONMENT as string] || "config/environment/.env.development";
      })(),
      isGlobal: true,
      load: [configurations],
    }),
    TypeOrmModule.forRootAsync({
      imports: undefined,
      useFactory: (configService: ConfigService) => ({
        type: "postgres",
        host: configService.get<IEnvironment>(
          "environments",
          {} as IEnvironment,
        ).databases.postgres.host,
        port: configService.get<IEnvironment>(
          "environments",
          {} as IEnvironment,
        ).databases.postgres.port,
        username: configService.get<IEnvironment>(
          "environments",
          {} as IEnvironment,
        ).databases.postgres.username,
        password: configService.get<IEnvironment>(
          "environments",
          {} as IEnvironment,
        ).databases.postgres.password,
        database: configService.get<IEnvironment>(
          "environments",
          {} as IEnvironment,
        ).databases.postgres.database,
        entities: [__dirname + "/**/*.schema{.ts,.js}"],
        migrations: ["dist/migrations/*.js"],
        synchronize: false,
        logging: process.env.ENVIRONMENT !== "production" ? "all" : ["error"],
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    AddressModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
