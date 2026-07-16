import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersSchema } from '../common/schemas/users.schema';
import { FindOptionsWhere, Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { PaginationDto } from '../../utils/pagination.dto';
import * as bcrypt from 'bcryptjs';
import { UserAuthProviderSchema } from '../common/schemas/userAuthProvider.schema';
import {
  UpdateUserAuthProviderDto,
  UserAuthProviderDto,
} from './dto/user-auth-providers.dto';

@Injectable()
export class UserAuthProvidersService {
  constructor(
    @InjectRepository(UsersSchema)
    private readonly userRepository: Repository<UsersSchema>,
    @InjectRepository(UserAuthProviderSchema)
    private readonly userAuthProviderRepository: Repository<UserAuthProviderSchema>,
    private readonly i18n: I18nService,
  ) {}
  async create(userAuthProviderDto: UserAuthProviderDto) {
    const existingUserProvider = await this.userAuthProviderRepository.findOne({
      where: {
        idUser: userAuthProviderDto.idUser,
        provider: userAuthProviderDto.provider,
      },
    });
    if (existingUserProvider)
      throw new NotFoundException(
        this.i18n.translate('translate.provider_found', {
          args: { provider: userAuthProviderDto.provider },
        }),
      );
    if (userAuthProviderDto.providerUid) {
      const existingProviderUid = await this.userAuthProviderRepository.findOne(
        {
          where: {
            provider: userAuthProviderDto.provider,
            providerUid: userAuthProviderDto.providerUid,
          },
        },
      );
      if (existingProviderUid)
        throw new NotFoundException(
          this.i18n.translate('translate.user_already_provider_found'),
        );
    }
    if (
      userAuthProviderDto.provider === 'local' &&
      !userAuthProviderDto.passwordHash
    )
      throw new NotFoundException(
        this.i18n.translate('translate.password_required_provider'),
      );
    if (
      userAuthProviderDto.provider !== 'local' &&
      userAuthProviderDto.passwordHash
    )
      throw new NotFoundException(
        this.i18n.translate('translate.only_password_provider_local'),
      );
    const provider =
      this.userAuthProviderRepository.create(userAuthProviderDto);
    return this.userAuthProviderRepository.save(provider);
  }
  async checkPassword(password: string, passwordDB: any): Promise<boolean> {
    return await bcrypt.compare(password, passwordDB);
  }
  async findLocalByUserId(idUser: string) {
    return this.userAuthProviderRepository
      .createQueryBuilder('provider')
      .addSelect('provider.passwordHash')
      .where('provider.idUser = :idUser', { idUser })
      .andWhere('provider.provider = :provider', { provider: 'local' })
      .getOne();
  }
  async findByProviderUid(providerUid: string) {
    return this.userAuthProviderRepository.findOne({
      where: {
        providerUid,
      },
      relations: ['user'],
    });
  }
  async createLocalProvider(idUser: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    return this.create({
      idUser,
      provider: 'local',
      passwordHash,
      emailVerified: false,
      isEnabled: true,
    });
  }
  async createExternalProvider(params: {
    idUser: string;
    provider: 'firebase_email' | 'google' | 'apple';
    providerUid: string;
    emailVerified?: boolean;
  }) {
    return this.create({
      idUser: params.idUser,
      provider: params.provider,
      providerUid: params.providerUid,
      emailVerified: params.emailVerified ?? false,
      isEnabled: true,
    });
  }
  async updateLastLogin(id: string) {
    await this.userAuthProviderRepository.update(id, {
      lastLoginAt: new Date(),
    });
    return true;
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

    let queryBuilder = this.userAuthProviderRepository
      .createQueryBuilder('user_auth_provider')
      .leftJoinAndSelect('user_auth_provider.user', 'user');

    if (search) {
      const searchFields = [
        'user_auth_provider.provider',
        'user_auth_provider.providerUid',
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
        const column = key.includes('.') ? key : `user_auth_provider.${key}`;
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
        : `user_auth_provider.${sortField}`;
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
  async findOne(id: string): Promise<UserAuthProviderSchema> {
    const userAuthProvider = await this.userAuthProviderRepository
      .createQueryBuilder('user_auth_provider')
      .leftJoinAndSelect('user_auth_provider.user', 'user')
      .where('user_auth_provider.id = :id', { id })
      .getOne();
    if (!userAuthProvider) {
      throw new NotFoundException(
        this.i18n.translate('translate.user_auth_provider_not_found'),
      );
    }
    return userAuthProvider;
  }
  async findOneByCriteria(
    param: FindOptionsWhere<UserAuthProviderSchema>,
  ): Promise<UserAuthProviderSchema> {
    const userAuthProvider = await this.userAuthProviderRepository.findOne({
      where: param,
      relations: ['user'],
    });
    if (!userAuthProvider) {
      throw new NotFoundException(
        this.i18n.translate('translate.user_auth_provider_not_found'),
      );
    }
    return userAuthProvider;
  }
  async update(
    id: string,
    updateUserAuthProviderDto: UpdateUserAuthProviderDto,
  ): Promise<UserAuthProviderSchema> {
    const userAuthProvider = await this.findOne(id);
    const updated = this.userAuthProviderRepository.merge(
      userAuthProvider,
      updateUserAuthProviderDto as any,
    );
    return await this.userAuthProviderRepository.save(updated);
  }
  async findByProviderUidAndProvider(providerUid: string, provider: string) {
    return await this.userAuthProviderRepository.findOne({
      where: {
        providerUid,
        provider,
      },
      relations: {
        user: {
          company: true,
        },
      },
    });
  }
}
