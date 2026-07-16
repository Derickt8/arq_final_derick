import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import * as bcrypt from 'bcryptjs';

import {CompanySchema} from '../common/schemas/company.schema';
import {RolesSchema} from '../common/schemas/roles.schema';
import {UsersSchema} from '../common/schemas/users.schema';
import { UserAuthProviderSchema } from '../common/schemas/userAuthProvider.schema';
import {ModuleSchema} from '../common/schemas/modules.schema';
// Interfaces
import {IApplication} from '../common/interfaces/application.interface';
import {ICompany} from '../common/interfaces/company.interface';
import {IUser} from '../common/interfaces/user.interface';
import {ApplicationsSchema} from '../common/schemas/applications.schema';
import {IRoles} from '../common/interfaces/roles.interface';
import {IUserRoles} from '../common/interfaces/role-by-user.interface';
import {UserRolesSchema} from '../common/schemas/usersRoles.schema';
import {MenusSchema} from '../common/schemas/menus.schema';
import {IMenus} from '../common/interfaces/menus.interface';
import {IModule} from '../common/interfaces/modules.interface';
import {IUserAuthProvider} from '../common/interfaces/user-auth-providers.interface';
import {PermissionsSchema} from "../common/schemas/permissions.schema";


@Injectable()
export class SeedService {
    private applicationsCreated: IApplication[] = [];
    private companiesCreated: ICompany[] = [];
    private rolesCreated: IRoles[] = [];
    private usersCreated: IUser[] = [];
    private userRolesCreated: IUserRoles[] = [];
    private permissionsCreated: PermissionsSchema[] = [];
    private modulesCreated: IModule[] = [];
    private menusCreated: IMenus[] = [];
    private userAuthProvidersCreated: UserAuthProviderSchema[] = [];

    constructor(
        @InjectRepository(ApplicationsSchema)
        private readonly modelApplication: Repository<IApplication>,
        @InjectRepository(CompanySchema)
        private readonly modelCompany: Repository<ICompany>,
        @InjectRepository(RolesSchema)
        private readonly modelRoles: Repository<IRoles>,
        @InjectRepository(UsersSchema)
        private readonly modelUsers: Repository<IUser>,
        @InjectRepository(UserRolesSchema)
        private readonly modelRoleByUsers: Repository<IUserRoles>,
        @InjectRepository(ModuleSchema)
        private readonly modelModule: Repository<IModule>,
        @InjectRepository(MenusSchema)
        private readonly modelMenu: Repository<IMenus>,
        @InjectRepository(UserAuthProviderSchema)
        private readonly modelUserAuthProvider: Repository<UserAuthProviderSchema>,
        @InjectRepository(PermissionsSchema)
        private readonly modelPermissions: Repository<PermissionsSchema>,
    ) {
    }

    async run() {
        const companies: Partial<ICompany>[] = [
            {
                businessName: 'RAPHASOFT S.A.S.',
                identification: '1391936359001',
                address: 'MANABI / MANTA / AVENIDA 4 DE NOVIEMBRE',
                mail: 'administrator@rapha-soft.com',
                status: 'A',
            },
            {
                businessName: 'CENTRO MEDICO RAPHA&MED S.A.',
                identification: '1391849729001',
                address: 'MANABI / MANTA / AVENIDA 4 DE NOVIEMBRE',
                mail: 'administrator@geodispatch.com',
                status: 'A',
            },
        ];
        this.companiesCreated = await this.modelCompany.save(
            this.modelCompany.create(companies),
        );
        const applications: Partial<IApplication>[] = [
            {
                idCompany: this.companiesCreated[0].id,
                name: 'AUTH MANAGE',
                description:
                    'APLICACIÓN PARA REGISTRAR USUARIOS, ROLES Y AUTENTICACIÓN.',
                alias: 'APP-001',
                status: 'A',
                settings: {
                    adminIdentifications: [
                        {identification: '1723304356'},
                        {identification: '1315494276'},
                    ],
                },
            },
            {
                idCompany: this.companiesCreated[0].id,
                name: 'DEAL MAKER',
                description: 'GESTIÓN DE COTIZACIONES.',
                alias: 'APP-002',
                status: 'A',
                settings: {bossQuotes: '1723304356'},
            },
            {
                idCompany: this.companiesCreated[0].id,
                name: 'HEALTH BOOK',
                description: 'AGENDAMIENTO MÉDICO.',
                alias: 'APP-003',
                status: 'A',
                settings: {},
            },
            {
                idCompany: this.companiesCreated[0].id,
                name: 'APP SIN MENUS',
                description: 'Aplicación utilizada para pruebas.',
                alias: 'APP-004',
                status: 'A',
                settings: {},
            },
            {
                idCompany: this.companiesCreated[0].id,
                name: 'APP INACTIVE',
                description: 'Aplicación utilizada para pruebas inactiva.',
                alias: 'APP-005',
                status: 'I',
                settings: {},
            },
        ];
        this.applicationsCreated = await this.modelApplication.save(
            this.modelApplication.create(applications),
        );
        const modules: Partial<IModule>[] = [
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'SECURITY',
                alias: 'MOD-SECURITY',
                description:
                    'MÓDULO ENCARGADO DE LA GESTIÓN DE SEGURIDAD, ACCESOS Y MENÚS.',
                status: 'A',
                isRegistered: true,
            },
        ];
        this.modulesCreated = await this.modelModule.save(
            this.modelModule.create(modules),
        );
        const menus: Partial<IMenus>[] = [
            {
                idModule: this.modulesCreated[0].id,
                idParentMenu: null,
                label: 'CONFIGURACIÓN',
                alias: 'MNU_CONFIG',
                status: 'A',
                isRegistered: true,
            },
            {
                idModule: this.modulesCreated[0].id,
                idParentMenu: null,
                label: 'administration.test',
                alias: 'administration.test',
                status: 'A',
                isRegistered: true,
            },
        ];
        this.menusCreated = await this.modelMenu.save(this.modelMenu.create(menus));
        const roles: Partial<IRoles>[] = [
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'ADMINISTRADOR',
                description: 'ACCESO TOTAL.',
                status: 'A',
            },
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'PRUEBAS',
                description: 'ACCESO A TEST.',
                status: 'A',
            },
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'ROL SIN PERMISOS',
                description: 'ACCESO A ROL SIN PERMISOS.',
                status: 'A',
            },
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'ROL CON PERMISOS',
                description: 'ACCESO A ROL CON PERMISOS.',
                status: 'A',
            },
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'ROL SIN MENUS',
                description: 'ACCESO A ROL SIN MENUS.',
                status: 'A',
            },
            {
                idApplication: this.applicationsCreated[0].id,
                name: 'FULL ACCESS',
                description: 'Usuario utilizado para pruebas exitosas.',
                status: 'A',
            },
        ];
        this.rolesCreated = await this.modelRoles.save(
            this.modelRoles.create(roles),
        );
        const users: Partial<IUser>[] = [
            {
                idCompany: this.companiesCreated[0].id,
                username: 'jfonseca',
                firstName: 'JOSÉ EMILIO',
                lastName: 'FONSECA PAZ',
                identification: '1723304356',
                address: 'AV. 4 NOVIEMBRE',
                mobil: '0939255807',
                mail: 'administrador@rapha-soft.com',
                dateOfBirth: '1994-05-06',
                status: 'A',
            },
            {
                idCompany: this.companiesCreated[1].id,
                username: 'jvelez',
                firstName: 'JAIMER HEBBEL',
                lastName: 'VELEZ PARRAGA',
                identification: '1315494276',
                address: 'AV. 4 NOVIEMBRE',
                mobil: '0983011605',
                mail: 'jvelez@rapha-soft.com',
                dateOfBirth: '2001-08-11',
                status: 'I',
            },
            {
                idCompany: this.companiesCreated[1].id,
                username: 'active_user_2',
                firstName: 'MARIA',
                lastName: 'PEREZ',
                identification: '1800000001',
                address: 'QUITO CENTRO',
                mobil: '0999999999',
                mail: 'inactive2@rapha-soft.com',
                dateOfBirth: '1998-01-01',
                status: 'A',
            },
            {
                idCompany: this.companiesCreated[0].id,
                username: 'providerinactive',
                firstName: 'TEST',
                lastName: 'INACTIVE',
                identification: '1800000002',
                address: 'QUITO',
                mobil: '0999999998',
                mail: 'inactive-provider@rapha-soft.com',
                dateOfBirth: '1990-01-01',
                status: 'A',
            },
            {
                idCompany: this.companiesCreated[0].id,
                username: 'rolehasnopermissions',
                firstName: 'TEST 2',
                lastName: 'ACTIVE',
                identification: '1800000005',
                address: 'QUITO',
                mobil: '0999999992',
                mail: 'rolehasnopermissions@rapha-soft.com',
                dateOfBirth: '1990-01-01',
                status: 'A',
            },
            {
                idCompany: this.companiesCreated[0].id,
                username: 'menusnotfound',
                firstName: 'TEST 6',
                lastName: 'ACTIVE',
                identification: '1800000006',
                address: 'QUITO',
                mobil: '0999999989',
                mail: 'menusnotfound@rapha-soft.com',
                dateOfBirth: '1990-01-01',
                status: 'A',
            },
            {
                idCompany: this.companiesCreated[0].id,
                username: 'fullaccess',
                firstName: 'FULL',
                lastName: 'ACCESS',
                identification: '1800000010',
                address: 'QUITO',
                mobil: '0999999980',
                mail: 'fullaccess@rapha-soft.com',
                dateOfBirth: '1990-01-01',
                status: 'A',
            },
        ];
      const usersWithSchemaFields = users.map((user) => ({
        ...user,
        phoneNumber: user.mobil,
      }));

      this.usersCreated = await this.modelUsers.save(
        this.modelUsers.create(usersWithSchemaFields),
      );
        const providers: Partial<IUserAuthProvider>[] = [
            {
                idUser: this.usersCreated[0]!.id,
                provider: 'local',
                passwordHash: await this.hashPassword('jfonseca'),
                emailVerified: true,
                isEnabled: true,
            },
            {
                idUser: this.usersCreated[1]!.id,
                provider: 'local',
                passwordHash: await this.hashPassword('jvelez'),
                emailVerified: true,
                isEnabled: false,
            },
            {
                idUser: this.usersCreated[3].id,
                provider: 'local',
                passwordHash: await this.hashPassword('test123'),
                emailVerified: true,
                isEnabled: false,
            },
            {
                idUser: this.usersCreated[4].id,
                provider: 'local',
                passwordHash: await this.hashPassword('test123'),
                emailVerified: true,
                isEnabled: true,
            },
            {
                idUser: this.usersCreated[5].id,
                provider: 'local',
                passwordHash: await this.hashPassword('test123'),
                emailVerified: true,
                isEnabled: true,
            },
            {
                idUser: this.usersCreated[6].id,
                provider: 'local',
                passwordHash: await this.hashPassword('test123'),
                emailVerified: true,
                isEnabled: true,
            },
        ];
        this.userAuthProvidersCreated =
            await this.modelUserAuthProvider.save(
                this.modelUserAuthProvider.create(providers),
            );
        const userRoles: Partial<IUserRoles>[] = [
            {
                idRole: this.rolesCreated[0].id,
                idUser: this.usersCreated[0].id,
            },
            {
                idRole: this.rolesCreated[2].id,
                idUser: this.usersCreated[0].id,
            },
            {
                idRole: this.rolesCreated[3].id,
                idUser: this.usersCreated[0].id,
            },
            {
                idRole: this.rolesCreated[3].id,
                idUser: this.usersCreated[4].id,
            },
            {
                idRole: this.rolesCreated[4].id,
                idUser: this.usersCreated[5].id,
            },
            {
                idRole: this.rolesCreated[5].id,
                idUser: this.usersCreated[6].id,
            },
        ];
        this.userRolesCreated = await this.modelRoleByUsers.save(
            this.modelRoleByUsers.create(userRoles),
        );
        const permissions: Partial<PermissionsSchema>[] = [
            {
                idRole: this.rolesCreated[0].id,
                name: 'PERMISO 1',
                description: 'DESCRIPCION DEL PERMISO 1',
                type: 'PERMISO',
                status: 'A',
                action: [],
                module: 'administration.test'
            },
            {
                idRole: this.rolesCreated[4].id,
                name: 'PERMISO 2',
                description: 'DESCRIPCION DEL PERMISO 1 SIN MENUS',
                type: 'PERMISO',
                status: 'A',
                action: [],
                module: 'administration.test1'
            },
            {
                idRole: this.rolesCreated[0].id,
                name: 'CONFIGURACIÓN',
                description: 'Permiso para acceder al menú Configuración.',
                type: 'PERMISO',
                status: 'A',
                action: ['create', 'read', 'update', 'delete'],
                module: 'MNU_CONFIG',
            },
            {
                idRole: this.rolesCreated[0].id,
                name: 'USUARIOS',
                description: 'Permiso para acceder al menú Usuarios.',
                type: 'PERMISO',
                status: 'A',
                action: ['create', 'read', 'update', 'delete'],
                module: 'MNU_USERS',
            },
            {
                idRole: this.rolesCreated[5].id,
                name: 'CONFIGURACIÓN',
                description: 'Permiso para acceder al menú Configuración.',
                type: 'PERMISO',
                status: 'A',
                action: ['create', 'read', 'update', 'delete'],
                module: 'MNU_CONFIG',
            },
            {
                idRole: this.rolesCreated[5].id,
                name: 'USUARIOS',
                description: 'Permiso para acceder al menú Usuarios.',
                type: 'PERMISO',
                status: 'A',
                action: ['create', 'read', 'update', 'delete'],
                module: 'MNU_USERS',
            },
            {
                idRole: this.rolesCreated[4].id,
                name: 'PERMISO SIN MENÚ',
                description: 'Permiso que no coincide con ningún menú.',
                type: 'PERMISO',
                status: 'A',
                action: ['read'],
                module: 'MENU_INEXISTENTE',
            },
        ];
        this.permissionsCreated = await this.modelPermissions.save(
            this.modelPermissions.create(permissions),
        );

    }

    getApplications() {
        return this.applicationsCreated;
    }

    getCompanies() {
        return this.companiesCreated;
    }

    getRoles() {
        return this.rolesCreated;
    }

    getUsers() {
        return this.usersCreated;
    }

    getUserAuthProviders() {
        return this.userAuthProvidersCreated;
    }

    getUserRoless() {
        return this.userRolesCreated;
    }

    getModules() {
        return this.modulesCreated;
    }

    getMenus() {
        return this.menusCreated;
    }

    async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return await bcrypt.hash(password, salt);
    }
}
