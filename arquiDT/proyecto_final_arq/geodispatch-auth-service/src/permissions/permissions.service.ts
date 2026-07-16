import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, In } from 'typeorm';
import { PermissionsSchema } from '../common/schemas/permissions.schema';
import { RolesSchema } from '../common/schemas/roles.schema';
import { MenusSchema } from '../common/schemas/menus.schema';
import { I18nService } from 'nestjs-i18n';
import {
  PermissionDto,
  UpdatePermissionDto,
} from '../permissions/dto/permissions.dto';
import { PaginationDto } from '../../utils/pagination.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(PermissionsSchema)
    private readonly permissionRepository: Repository<PermissionsSchema>,

    @InjectRepository(RolesSchema)
    private readonly rolesRepository: Repository<RolesSchema>,

    @InjectRepository(MenusSchema)
    private readonly menusRepository: Repository<MenusSchema>,

    private readonly i18n: I18nService,
  ) {}

  async create(dto: PermissionDto): Promise<PermissionsSchema> {
    const role = await this.rolesRepository.findOne({
      where: { id: dto.idRole },
    });
    if (!role) {
      throw new NotFoundException(
        this.i18n.translate('translate.role_not_found'),
      );
    }

    const menu = await this.menusRepository.findOne({
      where: { id: dto.idMenu },
    });
    if (!menu) {
      throw new NotFoundException(
        this.i18n.translate('translate.menu_not_found'),
      );
    }

    const exists = await this.permissionRepository.findOne({
      where: {
        idRole: dto.idRole,
      },
    });

    if (exists) {
      throw new NotFoundException(
        this.i18n.translate('translate.permission_found'),
      );
    }

    const newPermission = this.permissionRepository.create(dto);
    return await this.permissionRepository.save(newPermission);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: PermissionsSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'createdAt',
      sortOrder = 'ASC',
      where,
    } = paginationDto;

    let queryBuilder =
      this.permissionRepository.createQueryBuilder('permission');

    if (search) {
      const searchFields = [
        'permission.name',
        'permission.action',
        'permission.description',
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
        const column = key.includes('.') ? key : `permission.${key}`;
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
        : `permission.${sortField}`;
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

  async findOne(id: string): Promise<PermissionsSchema> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(
        this.i18n.translate('translate.permission_not_found'),
      );
    }
    return permission;
  }

  async findOneByCriteria(
    criteria: FindOptionsWhere<PermissionsSchema>,
  ): Promise<PermissionsSchema> {
    const where: any = { ...criteria };

    if (where.action && Array.isArray(where.action)) {
      where.action = In(where.action);
    }

    const permission = await this.permissionRepository.findOne({
      where,
    });

    if (!permission) {
      throw new NotFoundException(
        this.i18n.translate('translate.permission_not_found'),
      );
    }

    return permission;
  }

  async update(id: string, dto: UpdatePermissionDto) {
    await this.permissionRepository.update(id, dto);
    return await this.findOne(id);
  }
  async toggleStatus(id: string): Promise<PermissionsSchema> {
    const permissions = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permissions) {
      throw new NotFoundException(`permissions with ID ${id} not found`);
    }

    permissions.status = permissions.status === 'A' ? 'I' : 'A';

    return await this.permissionRepository.save(permissions);
  }
}
