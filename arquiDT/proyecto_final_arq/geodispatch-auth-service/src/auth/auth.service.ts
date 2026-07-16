import {Inject, Injectable, Logger, NotFoundException, UnauthorizedException} from '@nestjs/common';
import {UsersService} from '../users/users.service';
import {ConfigService} from '@nestjs/config';
import {JsonWebTokenError, JwtService, TokenExpiredError} from '@nestjs/jwt';
import {I18nService} from 'nestjs-i18n';
import {UserRolesService} from '../user-roles/userRoles.service';
import {ApplicationsService} from '../applications/applications.service';
import {IEnvironment} from '../common/interfaces/environment.interface';
import {UserDto} from '../users/dto/user.dto';
import {TokenDto} from './dto/token.dto';
import {UserAuthProvidersService} from "../user-auth-providers/user-auth-providers.service";
import {buildMenuTreeFromDbAndPermissions} from "../../utils";
import {MenusService} from "../menus/menus.service";
import {SignUpMobileDto} from "./dto/signUpMobile.dto";
import {RolesService} from "../roles/roles.service";
import {CompanyService} from "../company/company.service";
import * as admin from 'firebase-admin';
import {LoginFirebaseMobileDto} from "./dto/loginFirebaseMobile.dto";

@Injectable()
export class AuthService {
    private readonly logger = new Logger('AuthService');
    private environmentsApi: any;
    private environmentsSettings: any;

    constructor(
        private readonly userService: UsersService,
        private readonly userRolesService: UserRolesService,
        private readonly applicationsService: ApplicationsService,
        private readonly rolesService: RolesService,
        private readonly configService: ConfigService,
        private readonly jwtService: JwtService,
        private readonly i18n: I18nService,
        private readonly userAuthProvidersService: UserAuthProvidersService,
        private readonly menusService: MenusService,
        private readonly companyService: CompanyService,
        @Inject('FIREBASE_ADMIN')
        private readonly firebaseAdmin: admin.app.App,
    ) {
        this.environmentsApi =
            this.configService.get<IEnvironment>('environments')?.api;
        this.environmentsSettings =
            this.configService.get<IEnvironment>('environments')?.settings;
    }

    async signIn(user: any) {
        const applicationFound = await this.applicationsService.findOneParam({
            alias: user.alias,
        });
        if (!applicationFound) throw new NotFoundException(
            this.i18n.translate('translate.application_not_found'),
        );
        const userFound = await this.userService.findOneByCriteria({
            identification: user.identification,
        });
        if (!userFound) throw new NotFoundException(
            this.i18n.translate('translate.user_not_found'),
        );
        if (userFound.status !== this.environmentsSettings.statuses.statusActive) throw new NotFoundException(
            this.i18n.translate('translate.user_inactive'),
        );
        const localProvider = await this.userAuthProvidersService.findLocalByUserId(
            userFound.id,
        );
        if (!localProvider) throw new NotFoundException(
            this.i18n.translate('translate.user_auth_provider_not_found'),
        );
        if (!localProvider.isEnabled) throw new NotFoundException(
            this.i18n.translate('translate.provider_inactive'),
        );
        const isValidPassword = await this.userAuthProvidersService.checkPassword(
            user.password,
            localProvider.passwordHash,
        );
        if (!isValidPassword) throw new NotFoundException(
            this.i18n.translate('translate.password_invalid'),
        );
        const userRole = await this.userRolesService.findRolesByUserAndApplication(
            userFound.id,
            applicationFound.id,
        );
        if (!userRole?.role) throw new NotFoundException(
            this.i18n.translate('translate.role_not_found'),
        );
        const permissions = userRole.role.permissions || [];

        if (permissions.length < 1) throw new NotFoundException(
            this.i18n.translate('translate.role_without_permissions'),
        );
        const menus = await this.menusService.findByApplication(applicationFound.id);
        if (menus.length < 1) throw new NotFoundException(
            this.i18n.translate('translate.menus_not_found'),
        );
        const menu = buildMenuTreeFromDbAndPermissions(
            menus,
            permissions,
            this.environmentsSettings.statuses.statusActive,
        );
        if (menu.length < 1) throw new NotFoundException(
            this.i18n.translate('translate.menu_not_found_for_user'),
        );
        const payload = {
            sub: userFound.id,
            app: applicationFound.id
        };
        await this.userAuthProvidersService.updateLastLogin(localProvider.id);
        return {
            accessToken: await this.jwtService.signAsync(payload, {
                secret: this.configService.get<IEnvironment>('environments')?.jwt.secret,
            }),
            user: {
                id: userFound.id,
                sub: userFound.id,
                username: userFound.username,
                name: `${userFound.firstName} ${userFound.lastName}`,
                firstName: userFound.firstName,
                lastName: userFound.lastName,
                email: userFound.mail,
                birthday: userFound.dateOfBirth,
                identification: userFound.identification,
                phoneNumber: userFound.phoneNumber,
                idUserManager: userFound.idUserManager,
                avatar: userFound.profilePic || 'assets/images/avatars/brian-hughes.jpg',
                status: 'online',
                company: userFound.company || {},
            },
            application: {
                id: applicationFound.id,
                alias: applicationFound.alias,
                name: applicationFound.name,
                settings: applicationFound.settings || {},
            },
            role: {
                id: userRole.role.id,
                name: userRole.role.name,
                description: userRole.role.description,
            },
            menu,
        };
    }
    async signUpMobile(signUpMobileDto: SignUpMobileDto) {
        const companyFound = await this.companyService.findOneByCriteria({
            identification: signUpMobileDto.company
        })
        const applicationFound = await this.applicationsService.findOneParam({
            alias: signUpMobileDto.alias,
        });
        if (!applicationFound) throw new NotFoundException(
            this.i18n.translate('translate.application_not_found'),
        );
        const roleFound = await this.rolesService.findOneByCriteria({
            idApplication: applicationFound.id,
            name: signUpMobileDto.role,
        });

        if (!roleFound) {
            throw new NotFoundException(
                this.i18n.translate('translate.role_not_found'),
            );
        }
        const userAuthProvidersFound = await this.userAuthProvidersService.findByProviderUid(
            signUpMobileDto.firebaseUid
        )
        if (userAuthProvidersFound) throw new NotFoundException(
            this.i18n.translate('translate.user_found'),
        );
        const username = await this.userService.generateUsername(
            signUpMobileDto.firstName,
            signUpMobileDto.lastName,
            companyFound.id,
        );
        const modelUser = {
            idCompany: companyFound.id,
            username,
            firstName: signUpMobileDto.firstName,
            lastName: signUpMobileDto.lastName,
            mail: signUpMobileDto.mail,
            isMobileUser: true,
            countryCode: signUpMobileDto.countryCode,
            phoneNumber: signUpMobileDto.phoneNumber,
            status: this.environmentsSettings.statuses.statusActive,
        }
        const userCreated = await this.userService.createUser(modelUser)
        await this.userRolesService.create({
            idUser: userCreated.id,
            idRole: roleFound.id,
            status: this.environmentsSettings.statuses.statusActive,
        });
        return await this.userAuthProvidersService.create({
            provider: signUpMobileDto.provider,
            providerUid: signUpMobileDto.firebaseUid,
            idUser: userCreated.id,
            isEnabled: true,
            fcmToken: signUpMobileDto.fcmToken
        })
    }
    async loginFirebaseMobile(loginFirebaseMobileDto: LoginFirebaseMobileDto) {
        const applicationFound = await this.applicationsService.findOneParam({
            alias: loginFirebaseMobileDto.applicationAlias,
        });

        if (!applicationFound) {
            throw new NotFoundException(
                this.i18n.translate('translate.application_not_found'),
            );
        }

        const decodedToken = await this.firebaseAdmin
            .auth()
            .verifyIdToken(loginFirebaseMobileDto.firebaseIdToken);
        console.log('decodedTokenAAA', decodedToken)

        const firebaseUid = decodedToken.uid;
        const firebaseEmail = decodedToken.email;

        if (!firebaseUid) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_auth_provider_not_found'),
            );
        }

        const firebaseProvider =
            await this.userAuthProvidersService.findByProviderUidAndProvider(
                firebaseUid,
                'firebase_email',
            );

        if (!firebaseProvider) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_auth_provider_not_found'),
            );
        }

        if (!firebaseProvider.isEnabled) {
            throw new NotFoundException(
                this.i18n.translate('translate.provider_inactive'),
            );
        }

        const userFound = firebaseProvider.user;

        if (!userFound) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_not_found'),
            );
        }

        if (userFound.status !== this.environmentsSettings.statuses.statusActive) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_inactive'),
            );
        }

        const userRole =
            await this.userRolesService.findRolesByUserAndApplication(
                userFound.id,
                applicationFound.id,
            );
        if (!userRole?.role) {
            throw new NotFoundException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const permissions = userRole.role.permissions || [];
        if (permissions.length < 1) {
            throw new NotFoundException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const menus = await this.menusService.findByApplication(
            applicationFound.id,
        );
        console.log('permissionsAAA', menus)
        if (menus.length < 1) {
            throw new NotFoundException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const menu = buildMenuTreeFromDbAndPermissions(
            menus,
            permissions,
            this.environmentsSettings.statuses.statusActive,
        );

        const payload = {
            sub: userFound.id,
            app: applicationFound.id,
        };

        await this.userAuthProvidersService.updateLastLogin(
            firebaseProvider.id,
        );
        const token = await this.jwtService.signAsync(payload, {
            secret: this.configService.get<IEnvironment>('environments')?.jwt
                .secret,
        })
        console.log('tokenA', token)

        return {
            accessToken: token,
            user: {
                id: userFound.id,
                sub: userFound.id,
                username: userFound.username,
                name: `${userFound.firstName} ${userFound.lastName}`,
                firstName: userFound.firstName,
                lastName: userFound.lastName,
                email: userFound.mail || firebaseEmail,
                birthday: userFound.dateOfBirth,
                identification: userFound.identification,
                phoneNumber: userFound.phoneNumber,
                idUserManager: userFound.idUserManager,
                avatar:
                    userFound.profilePic ||
                    'assets/images/avatars/brian-hughes.jpg',
                status: 'online',
                company: userFound.company || {},
            },
            application: {
                id: applicationFound.id,
                alias: applicationFound.alias,
                name: applicationFound.name,
                settings: applicationFound.settings || {},
            },
            role: {
                id: userRole.role.id,
                name: userRole.role.name,
                description: userRole.role.description,
            },
            menu,
        };
    }
    async testFirebaseToken(token: string) {
        return await this.firebaseAdmin
            .auth()
            .verifyIdToken(token);
    }
    async signUp(userDTO: UserDto) {
        return this.userService.create(userDTO);
    }

    async validateToken(tokenDto: TokenDto) {
        let verifyToken: any;

        try {
            verifyToken = await this.jwtService.verifyAsync(tokenDto.accessToken, {
                secret: this.configService.get<IEnvironment>('environments')?.jwt.secret,
            });
        } catch (error) {
            if (error instanceof TokenExpiredError) {
                throw new UnauthorizedException(
                    this.i18n.translate('translate.token_expired'),
                );
            }
            if (error instanceof JsonWebTokenError) {
                throw new UnauthorizedException(
                    this.i18n.translate('translate.invalid_token'),
                );
            }
            throw new UnauthorizedException(
                this.i18n.translate('translate.invalid_token'),
            );
        }
        const userFound = await this.userService.findOne(verifyToken.sub);

        if (!userFound) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_not_found'),
            );
        }

        if (userFound.status !== this.environmentsSettings.statuses.statusActive) {
            throw new UnauthorizedException(
                this.i18n.translate('translate.user_inactive'),
            );
        }

        const applicationFound = await this.applicationsService.findOne(
            verifyToken.app,
        );

        if (!applicationFound) {
            throw new NotFoundException(
                this.i18n.translate('translate.application_not_found'),
            );
        }

        const userRole =
            await this.userRolesService.findRolesByUserAndApplication(
                userFound.id,
                applicationFound.id,
            );

        if (!userRole?.role) {
            throw new UnauthorizedException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const permissions = userRole.role.permissions || [];

        if (permissions.length < 1) {
            throw new UnauthorizedException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const menus = await this.menusService.findByApplication(
            applicationFound.id,
        );

        if (menus.length < 1) {
            throw new UnauthorizedException(
                this.i18n.translate('translate.role_not_found'),
            );
        }

        const menu = buildMenuTreeFromDbAndPermissions(
            menus,
            permissions,
            this.environmentsSettings.statuses.statusActive,
        );

        return {
            accessToken: tokenDto.accessToken,
            user: {
                id: userFound.id,
                sub: userFound.id,
                username: userFound.username,
                name: `${userFound.firstName} ${userFound.lastName}`,
                firstName: userFound.firstName,
                lastName: userFound.lastName,
                email: userFound.mail,
                birthday: userFound.dateOfBirth,
                identification: userFound.identification,
                phoneNumber: userFound.phoneNumber,
                idUserManager: userFound.idUserManager,
                avatar:
                    userFound.profilePic ||
                    'assets/images/avatars/brian-hughes.jpg',
                status: 'online',
                company: userFound.company || {},
            },
            application: {
                id: applicationFound.id,
                alias: applicationFound.alias,
                name: applicationFound.name,
                settings: applicationFound.settings || {},
            },
            role: {
                id: userRole.role.id,
                name: userRole.role.name,
                description: userRole.role.description,
            },
            menu,
        };
    }
}
