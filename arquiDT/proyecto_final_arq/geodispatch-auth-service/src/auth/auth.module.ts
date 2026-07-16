import {Module} from '@nestjs/common';
import {PassportModule} from '@nestjs/passport';
import {JwtModule} from '@nestjs/jwt';
import {ConfigModule, ConfigService} from '@nestjs/config';
import {APP_GUARD} from '@nestjs/core';
import {TypeOrmModule} from '@nestjs/typeorm';
import {IEnvironment} from '../common/interfaces/environment.interface';
import {AuthController} from './auth.controller';
import {AuthService} from './auth.service';
import {JwtStrategy} from './strategies/jwt.strategy';
import {CustomAuthGuards} from './guards/custom-auth.guards';
import {ProvidersHttp} from '../../providers/providers.http';
import {UsersService} from '../users/users.service';
import {ApplicationsService} from '../applications/applications.service';
import {UserRolesService} from '../user-roles/userRoles.service';
import {ApplicationsSchema} from '../common/schemas/applications.schema';
import {CompanySchema} from '../common/schemas/company.schema';
import {UsersSchema} from '../common/schemas/users.schema';
import {UserRolesSchema} from '../common/schemas/usersRoles.schema';
import {RolesSchema} from '../common/schemas/roles.schema';
import {UserAuthProvidersService} from "../user-auth-providers/user-auth-providers.service";
import {UserAuthProviderSchema} from "../common/schemas/userAuthProvider.schema";
import {MenusSchema} from "../common/schemas/menus.schema";
import {MenusService} from "../menus/menus.service";
import {ModulesService} from "../modules/modules.service";
import {ModuleSchema} from "../common/schemas/modules.schema";
import {RolesService} from "../roles/roles.service";
import {CompanyService} from "../company/company.service";
import {FirebaseAdminProvider} from "../../config/firebase/firebase-admin.provider";
import {LegalContentSchema} from "../common/schemas/legalContent.schema";
import {GoogleDriveService} from "../google-drive/google-drive.service";

@Module({
    controllers: [AuthController],
    providers: [
        JwtStrategy,
        {
            provide: APP_GUARD,
            useClass: CustomAuthGuards,
        },
        ProvidersHttp,
        AuthService,
        UsersService,
        ApplicationsService,
        UserRolesService,
        UserAuthProvidersService,
        MenusService,
        ModulesService,
        RolesService,
        CompanyService,
        FirebaseAdminProvider,
        GoogleDriveService
    ],
    imports: [
        PassportModule,
        ConfigModule,
        JwtModule.registerAsync({
            useFactory: (configService: ConfigService) => {
                const env = configService.get<IEnvironment>(
                    'environments',
                    {} as IEnvironment,
                );
                if (!env.jwt.secret) {
                    throw new Error('JWT_SECRET no está definido');
                }
                return {
                    secret: env?.jwt?.secret,
                    signOptions: {
                        expiresIn: env?.jwt?.expiresIn as unknown as number,
                    },
                };
            },
            imports: [ConfigModule],
            inject: [ConfigService],
        }),
        TypeOrmModule.forFeature([
            ApplicationsSchema,
            UsersSchema,
            CompanySchema,
            UserRolesSchema,
            RolesSchema,
            UserAuthProviderSchema,
            MenusSchema,
            ModuleSchema,
            LegalContentSchema
        ]),
    ],
})
export class AuthModule {
}
