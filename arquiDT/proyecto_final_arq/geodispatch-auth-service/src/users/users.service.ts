import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {UsersSchema} from '../common/schemas/users.schema';
import {FindOptionsWhere, Not, Repository} from 'typeorm';
import {CompanySchema} from '../common/schemas/company.schema';
import {I18nService} from 'nestjs-i18n';
import {UpdateUserDto, UserDto, UserSummaryResponseDto} from './dto/user.dto';
import {IUser} from '../common/interfaces/user.interface';
import {PaginationDto} from './dto/PaginationDto';
import * as bcrypt from 'bcryptjs';
import path from "path";
import {GoogleDriveService} from "../google-drive/google-drive.service";
import {IEnvironment} from "../common/interfaces/environment.interface";
import {ConfigService} from "@nestjs/config";
import {RolesSchema} from "../common/schemas/roles.schema";

@Injectable()
export class UsersService {
    private setupSettings: IEnvironment['settings'];

    constructor(
        @InjectRepository(UsersSchema)
        private readonly userRepository: Repository<UsersSchema>,
        @InjectRepository(RolesSchema)
        private readonly roleRepository: Repository<RolesSchema>,
        @InjectRepository(UsersSchema) private modelUsers: Repository<IUser>,
        @InjectRepository(CompanySchema)
        private readonly modelCompany: Repository<CompanySchema>,
        private readonly i18n: I18nService,
        private readonly googleDriveService: GoogleDriveService,
        private readonly configService: ConfigService,
    ) {
        const env = this.configService.get<IEnvironment>('environments');
        if (!env?.settings) {
            throw new Error('Settings configuration not found');
        }
        this.setupSettings = env.settings;
    }

    async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return await bcrypt.hash(password, salt);
    }

    async updatePassword(id: string, newPassword: string): Promise<IUser> {
        const user = await this.modelUsers.findOne({where: {id}});
        if (!user)
            throw new NotFoundException(
                this.i18n.translate('translate.user_not_found'),
            );

        user.password = await this.hashPassword(newPassword);
        return await this.modelUsers.save(user);
    }

    async create(userDto: UserDto): Promise<UsersSchema> {
        const company = await this.modelCompany.findOne({
            where: {id: userDto.idCompany},
        });

        if (!company) {
            throw new NotFoundException(
                this.i18n.translate('translate.company_not_found', {
                    args: {idCompany: userDto.idCompany},
                }),
            );
        }

        const existUserById = await this.userRepository.findOne({
            where: {
                idCompany: userDto.idCompany,
                identification: userDto.identification,
            },
        });

        if (existUserById) {
            throw new ConflictException(
                this.i18n.translate('translate.verify_user_by_identification', {
                    args: {identification: userDto.identification},
                }),
            );
        }

        const cleanMail = userDto.mail?.toLowerCase().trim();
        const existUserByMail = await this.userRepository.findOne({
            where: {
                idCompany: userDto.idCompany,
                mail: cleanMail,
            },
        });

        if (existUserByMail) {
            throw new ConflictException(
                this.i18n.translate('translate.verify_user_by_mail', {
                    args: {mail: userDto.mail},
                }),
            );
        }

        const cleanUsername = userDto.username?.toLowerCase().trim();
        const existUserByUsername = await this.userRepository.findOne({
            where: {
                idCompany: userDto.idCompany,
                username: cleanUsername,
            },
        });

        if (existUserByUsername) {
            throw new ConflictException(
                this.i18n.translate('translate.verify_user_by_user_name', {
                    args: {username: userDto.username},
                }),
            );
        }

        const existUserByMobil = await this.userRepository.findOne({
            where: {
                idCompany: userDto.idCompany,
                phoneNumber: userDto.phoneNumber,
            },
        });

        if (existUserByMobil) {
            throw new ConflictException(
                this.i18n.translate('translate.verify_user_by_mobil', {
                    args: {mobil: userDto.phoneNumber},
                }),
            );
        }

        userDto.mail = cleanMail;
        userDto.username = cleanUsername;

        const newUser = this.userRepository.create(userDto);
        return await this.userRepository.save(newUser);
    }

    async createUser(userDto: any): Promise<UsersSchema> {
        const newUser = this.userRepository.create(
            userDto,
        ) as unknown as UsersSchema;
        return await this.userRepository.save(newUser);
    }

    async verifyUser(model: { identification: string; idCompany: string }) {
        try {
            return await this.findOneByCriteria({
                identification: model.identification,
                idCompany: model.idCompany,
            } as any);
        } catch (e) {
            return await this.create({
                idCompany: model.idCompany,
                identification: model.identification,
            } as unknown as UserDto);
        }
    }

    async findAll(paginationDto: PaginationDto): Promise<{
        data: any[];
        total: number;
        page: number;
        limit: number;
    }> {
        const {
            page = 1,
            limit = 10,
            search,
            sortField = 'createdAt',
            sortOrder = 'DESC',
            where,
        } = paginationDto;

        let queryBuilder = this.modelUsers
            .createQueryBuilder('users')
            .leftJoinAndSelect('users.userManager', 'userManager')
            .leftJoinAndSelect('users.company', 'company')
            .leftJoinAndSelect('users.userRoles', 'userRoles', 'userRoles.status = :roleStatus', {roleStatus: 'A'})
            .leftJoinAndSelect('userRoles.role', 'role', 'role.status = :roleStatus', {roleStatus: 'A'});

        if (search) {
            const searchFields = [
                'users.username',
                'users.firstName',
                'users.lastName',
            ];
            const orConditions = searchFields.map(
                (field) => `${field} ILIKE :search`,
            );
            queryBuilder.andWhere(`(${orConditions.join(' OR ')})`, {
                search: `%${search}%`,
            });
        }

        if (where) {
            const parsedWhere = typeof where === 'string' ? JSON.parse(where) : where;

            Object.entries(parsedWhere).forEach(([key, value]) => {
                const column = key.includes('.') ? key : `users.${key}`;
                const paramKey = key.replace(/\./g, '_');

                if (Array.isArray(value)) {
                    queryBuilder.andWhere(`${column} IN (:...${paramKey})`, {
                        [paramKey]: value,
                    });
                    return;
                }
                queryBuilder.andWhere(`${column} = :${paramKey}`, {
                    [paramKey]: value,
                });
            });
        }

        if (sortField && sortOrder) {
            const orderColumn = sortField.includes('.')
                ? sortField
                : `users.${sortField}`;
            queryBuilder = queryBuilder.orderBy(
                orderColumn,
                sortOrder.toUpperCase() as 'ASC' | 'DESC',
            );
        }

        queryBuilder = queryBuilder.skip((page - 1) * limit).take(limit);

        const [data, total] = await queryBuilder.getManyAndCount();

        return {
            data,
            total,
            page,
            limit,
        };
    }

    async findOne(id: string): Promise<UsersSchema> {
        const user = await this.userRepository
            .createQueryBuilder('users')
            .leftJoinAndSelect('users.company', 'company')
            .where('users.id = :id', {id})
            .getOne();

        if (!user) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_not_found'),
            );
        }
        return user;
    }

    async findOneByCriteria(
        param: FindOptionsWhere<UsersSchema>,
    ): Promise<UsersSchema> {
        const user = await this.userRepository.findOne({
            where: param,
            relations: {
                company: true,
            },
        });

        if (!user) {
            throw new NotFoundException(
                this.i18n.translate('translate.user_not_found'),
            );
        }
        return user;
    }

    async getUsersSummary(
        companyIdentification: string,
    ): Promise<UserSummaryResponseDto[]> {
        const data = await this.roleRepository
            .createQueryBuilder('role')
            .innerJoin('applications', 'app', 'app.id = role.idApplication')
            .innerJoin(
                'company',
                'company',
                'company.id = app.idCompany AND company.identification = :companyIdentification',
                {companyIdentification},
            )
            .leftJoin(
                'roles_by_user',
                'rbu',
                'rbu.idRole = role.id AND rbu.status = :status',
                {status: 'A'},
            )
            .leftJoin(
                'users',
                'user',
                'user.id = rbu.idUser AND user.status = :status AND user.idCompany = company.id',
                {status: 'A'},
            )
            .select('role.id', 'roleId')
            .addSelect('role.name', 'roleName')
            .addSelect('app.alias', 'applicationAlias')
            .addSelect('COUNT(DISTINCT user.id)', 'count')
            .where('role.status = :status', {status: 'A'})
            .andWhere('app.status = :status', {status: 'A'})
            .groupBy('role.id')
            .addGroupBy('role.name')
            .addGroupBy('app.alias')
            .orderBy('role.name', 'ASC')
            .getRawMany();

        const summary = data.map((item, index) => ({
            id: index + 2,
            title: item.roleName,
            count: Number(item.count),
            description: `Usuarios con rol ${item.roleName} en ${item.applicationAlias}`,
        }));

        // Contar TODOS los usuarios de la compañía (con o sin rol)
        const totalUsers = await this.userRepository
            .createQueryBuilder('users')
            .innerJoin('users.company', 'company')
            .where('company.identification = :companyIdentification', { companyIdentification })
            .andWhere('users.status = :status', { status: 'A' })
            .getCount();

        return [
            {
                id: 1,
                title: 'TOTAL USERS',
                count: totalUsers,
                description: 'Usuarios registrados en todas las aplicaciones',
            },
            ...summary,
        ];
    }

    async update(
        id: string,
        updateUserDto: UpdateUserDto,
        file?: any,
    ): Promise<UsersSchema> {
        const user = await this.findOne(id);
        const idCompany = updateUserDto.idCompany ?? user.idCompany;
        if (updateUserDto.identification) {
            const existUserById = await this.userRepository.findOne({
                where: {
                    id: Not(id),
                    idCompany,
                    identification: updateUserDto.identification,
                },
            });
            if (existUserById) {
                throw new ConflictException(
                    this.i18n.translate('translate.verify_user_by_identification', {
                        args: {identification: updateUserDto.identification},
                    }),
                );
            }
        }
        if (updateUserDto.mail) {
            const mail = updateUserDto.mail.toLowerCase().trim();
            const existUserByMail = await this.userRepository.findOne({
                where: {
                    id: Not(id),
                    idCompany,
                    mail,
                },
            });
            if (existUserByMail) {
                throw new ConflictException(
                    this.i18n.translate('translate.verify_user_by_mail', {
                        args: {mail: updateUserDto.mail},
                    }),
                );
            }
            updateUserDto.mail = mail;
        }
        if (updateUserDto.username) {
            const username = updateUserDto.username.toLowerCase().trim();
            const existUserByUsername = await this.userRepository.findOne({
                where: {
                    id: Not(id),
                    idCompany,
                    username,
                },
            });
            if (existUserByUsername) {
                throw new ConflictException(
                    this.i18n.translate('translate.verify_user_by_username', {
                        args: {username: updateUserDto.username},
                    }),
                );
            }
            updateUserDto.username = username;
        }
        if (updateUserDto.phoneNumber) {
            const existUserByMobil = await this.userRepository.findOne({
                where: {
                    id: Not(id),
                    idCompany,
                    phoneNumber: updateUserDto.phoneNumber,
                },
            });
            if (existUserByMobil) {
                throw new ConflictException(
                    this.i18n.translate('translate.verify_user_by_mobil', {
                        args: {mobil: updateUserDto.phoneNumber},
                    }),
                );
            }
        }
        if (!file) {
            const updated = this.userRepository.merge(user, updateUserDto as any);
            return await this.userRepository.save(updated);
        }

        if (user.profilePicDriveId) {
            await this.googleDriveService.deleteFile(user.profilePicDriveId);
        }

        const driveFile = await this.googleDriveService.uploadFileFromBuffer(
            file,
            this.setupSettings.googleDrive.pathDriveProfile,
            `${user.username}${path.extname(file.originalname)}`,
        );
        updateUserDto.profilePic = driveFile.imageUrl;
        updateUserDto.profilePicDriveId = driveFile.id;
        const updated = this.userRepository.merge(user, updateUserDto as any);
        return await this.userRepository.save(updated);
    }

    async generateUsername(
        firstName: string,
        lastName: string,
        idCompany: string,
    ): Promise<string> {
        // 🔹 1. base (nombre.apellido)
        let baseUsername = `${firstName}.${lastName}`
            .toLowerCase()
            .normalize('NFD') // quita acentos
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9.]/g, '');
        // 🔹 2. limitar longitud
        baseUsername = baseUsername.substring(0, 20);
        let username = baseUsername;
        let counter = 1;
        // 🔹 3. verificar existencia
        while (true) {
            const exists = await this.userRepository.exist({
                where: {
                    username,
                    idCompany,
                },
            });
            if (!exists) break;
            username = `${baseUsername}${counter}`;
            counter++;
            // 🔹 opcional: evitar infinito
            if (counter > 9999) {
                throw new Error('No se pudo generar username único');
            }
        }
        return username;
    }

    async toggleStatus(id: string): Promise<UsersSchema> {
        const user = await this.userRepository.findOne({where: {id}});

        if (!user) {
            throw new NotFoundException(`user with ID ${id} not found`);
        }

        user.status = user.status === 'A' ? 'I' : 'A';

        return await this.userRepository.save(user);
    }
}
