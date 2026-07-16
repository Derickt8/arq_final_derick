import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { IEnvironment } from "../common/interfaces/environment.interface";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { APP_GUARD } from "@nestjs/core";
import { CustomAuthGuards } from "./guards/custom-auth.guards";
import { ProvidersHttp } from "../../providers/providers.http";

@Module({
  controllers: [],
  providers: [
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: CustomAuthGuards,
    },
    ProvidersHttp,
  ],
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const env = configService.get<IEnvironment>("environments");

        if (!env) {
          throw new Error("Environments configuration not found");
        }

        return {
          secret: env.jwt.secret,
          signOptions: {
            audience: env.api.appUrl,
            expiresIn: env.jwt.expiresIn as any,
          },
        };
      },
    }),
  ],
})
export class AuthModule {}
