import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { UserRolesSchema } from '../common/schemas/usersRoles.schema';
import { UsersSchema } from '../common/schemas/users.schema';
import { RolesSchema } from '../common/schemas/roles.schema';
import { I18nService } from 'nestjs-i18n';
import { PaginationDto } from '../../utils/pagination.dto';
import { UserRoleDto, UpdateUserRoleDto } from './dto/userRoles.dto';
import { CompanySchema } from '../common/schemas/company.schema';

@Injectable()
export class UserRolesService {
  private readonly logger = new Logger('UserRolesService');

  constructor(
    @InjectRepository(UserRolesSchema)
    private userRoleRepository: Repository<UserRolesSchema>,
    @InjectRepository(UsersSchema)
    private userRepository: Repository<UsersSchema>,
    @InjectRepository(RolesSchema)
    private roleRepository: Repository<RolesSchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(dto: UserRoleDto) {
    const user = await this.userRepository.findOne({
      where: { id: dto.idUser },
    });
    if (!user)
      throw new NotFoundException(
        this.i18n.translate('translate.user_not_found'),
      );

    const role = await this.roleRepository.findOne({
      where: { id: dto.idRole },
    });
    if (!role)
      throw new NotFoundException(
        this.i18n.translate('translate.role_not_found'),
      );

    const existingRelation = await this.userRoleRepository.findOne({
      where: {
        idUser: dto.idUser,
        idRole: dto.idRole,
      },
    });

    if (existingRelation)
      throw new ConflictException(
        this.i18n.translate('translate.user_role_already_exists'),
      );

    const newRelation = this.userRoleRepository.create(dto);
    return await this.userRoleRepository.save(newRelation);
  }
  async findAll(paginationDto: PaginationDto): Promise<{
    data: UserRolesSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortField,
      sortOrder,
      where,
    } = paginationDto;

    let queryBuilder = this.userRoleRepository
      .createQueryBuilder('userRole')
      .leftJoinAndSelect('userRole.user', 'user')
      .leftJoinAndSelect('userRole.role', 'role');

    if (search) {
      const searchFields = ['user.identification', 'role.name'];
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
        const paramKey = key.replace(/\./g, '_');

        if (key === 'idUser') {
          queryBuilder.andWhere('user.id = :idUser', { idUser: value });
        } else if (key === 'idRole') {
          queryBuilder.andWhere('role.id = :idRole', { idRole: value });
        } else if (key === 'idApplication') {
          queryBuilder.andWhere('role.idApplication = :idApplication', {
            idApplication: value,
          });
        } else {
          const column = key.includes('.') ? key : `userRole.${key}`;

          if (Array.isArray(value)) {
            queryBuilder.andWhere(`${column} IN (:...${paramKey})`, {
              [paramKey]: value,
            });
            return;
          }
          queryBuilder.andWhere(`${column} = :${paramKey}`, {
            [paramKey]: value,
          });
        }
      });
    }

    if (sortField && sortOrder) {
      queryBuilder = queryBuilder.orderBy(
        `userRole.${sortField}`,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    }

    queryBuilder = queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<UserRolesSchema> {
    const relation = await this.userRoleRepository
      .createQueryBuilder('userRole')
      .leftJoinAndSelect('userRole.user', 'user')
      .leftJoinAndSelect('userRole.role', 'role')
      .where('userRole.id = :id', { id })
      .getOne();

    if (!relation)
      throw new NotFoundException(
        this.i18n.translate('translate.user_role_not_found'),
      );
    return relation;
  }

  async findOneByCriteria(
    param: FindOptionsWhere<UserRolesSchema>,
  ): Promise<UserRolesSchema> {
    const relation = await this.userRoleRepository.findOne({
      where: param,
      relations: ['user', 'role'],
    });

    if (!relation)
      throw new NotFoundException(
        this.i18n.translate('translate.user_role_not_found'),
      );
    return relation;
  }

  async update(id: string, updateDto: UpdateUserRoleDto) {
    const relation = await this.findOne(id);
    const updated = Object.assign(relation, updateDto);
    return await this.userRoleRepository.save(updated);
  }
  async findRolesByUserAndApplication(idUser: string, idApplication: string) {
    return this.userRoleRepository
      .createQueryBuilder('ur')
      .leftJoinAndSelect('ur.role', 'role')
      .leftJoinAndSelect('ur.user', 'user')
      .leftJoinAndSelect('role.application', 'application')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .where('ur.idUser = :idUser', { idUser })
      .andWhere('ur.status = :status', { status: 'A' })
      .andWhere('role.status = :status', { status: 'A' })
      .andWhere('application.id = :appId', { appId: idApplication })
      .getOne();
  }
  async toggleStatus(id: string): Promise<UserRolesSchema> {
    const userRole = await this.userRoleRepository.findOne({ where: { id } });

    if (!userRole) {
      throw new NotFoundException(`userRole with ID ${id} not found`);
    }

    userRole.status = userRole.status === 'A' ? 'I' : 'A';

    return await this.userRoleRepository.save(userRole);
  }
}
