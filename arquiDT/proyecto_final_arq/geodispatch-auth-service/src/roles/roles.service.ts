import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {RolesSchema} from '../common/schemas/roles.schema';
import {ApplicationsSchema} from '../common/schemas/applications.schema';
import {FindOptionsWhere, Repository} from 'typeorm';
import {I18nService} from 'nestjs-i18n';
import {RoleDto, UpdateRoleDto} from './dto/roles.dto';
import {PaginationDto} from '../../utils/pagination.dto';
import { CompanySchema } from '../common/schemas/company.schema';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(RolesSchema)
    private readonly roleRepository: Repository<RolesSchema>,
    @InjectRepository(ApplicationsSchema)
    private readonly applicationRepository: Repository<ApplicationsSchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(roleDto: RoleDto): Promise<RolesSchema> {
    const application = await this.applicationRepository.findOne({
      where: {
        id: roleDto.idApplication,
      },
    });

    if (!application) {
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found', {
          args: { id: roleDto.idApplication },
        }),
      );
    }

    const existRoleByName = await this.roleRepository.findOne({
      where: {
        name: roleDto.name,
        idApplication: roleDto.idApplication,
      },
    });

    if (existRoleByName) {
      throw new ConflictException(
        this.i18n.translate('translate.role_found_by_name', {
          args: { name: roleDto.name },
        }),
      );
    }

    const newRole = this.roleRepository.create(
      roleDto as any,
    ) as unknown as RolesSchema;
    return await this.roleRepository.save(newRole);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: RolesSchema[];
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
    let queryBuilder = this.roleRepository
      .createQueryBuilder('roles')
      .leftJoinAndSelect('roles.application', 'application');
    if (search) {
      const searchFields = [
        'roles.name',
        'roles.description',
        'application.name',
        'application.alias',
        'application.description',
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
        const column = key.includes('.') ? key : `roles.${key}`;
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
      queryBuilder = queryBuilder.orderBy(
        `roles.${sortField}`,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    }
    queryBuilder = queryBuilder.skip((page - 1) * limit).take(limit);
    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<RolesSchema> {
    const role = await this.roleRepository
      .createQueryBuilder('roles')
      .leftJoinAndSelect('roles.application', 'application')
      .where('roles.id = :id', { id })
      .getOne();

    if (!role) {
      throw new NotFoundException(
        this.i18n.translate('translate.role_not_found'),
      );
    }
    return role;
  }

  async findOneByCriteria(
    param: FindOptionsWhere<RolesSchema>,
  ): Promise<RolesSchema> {
    const role = await this.roleRepository.findOne({
      where: param,
      relations: ['application'],
    });
    if (!role) {
      throw new NotFoundException(
        this.i18n.translate('translate.role_not_found'),
      );
    }

    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);
    const updated = Object.assign(role, updateRoleDto);
    return await this.roleRepository.save(updated);
  }
  async toggleStatus(id: string): Promise<RolesSchema> {
    const role = await this.roleRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`role with ID ${id} not found`);
    }

    role.status = role.status === 'A' ? 'I' : 'A';

    return await this.roleRepository.save(role);
  }
}
