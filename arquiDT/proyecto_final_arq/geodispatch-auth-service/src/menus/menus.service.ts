import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import {MenusDto} from './dto/menus.dto';
import {InjectRepository} from '@nestjs/typeorm';
import {MenusSchema} from '../common/schemas/menus.schema';
import {I18nService} from 'nestjs-i18n';
import {Repository, FindOptionsWhere} from 'typeorm';
import {PaginationDto} from '../../utils/pagination.dto';
import {ModuleSchema} from '../common/schemas/modules.schema';
import { CompanySchema } from '../common/schemas/company.schema';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(MenusSchema)
    private readonly menuRepository: Repository<MenusSchema>,
    @InjectRepository(ModuleSchema)
    private readonly moduleRepository: Repository<ModuleSchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(menuDto: MenusDto): Promise<MenusSchema> {
    const module = await this.moduleRepository.findOne({
      where: { id: menuDto.idModule },
    });

    if (!module) {
      throw new NotFoundException(
        this.i18n.translate('translate.module_not_found'),
      );
    }

    if (menuDto.idParent) {
      const parent = await this.menuRepository.findOne({
        where: { id: menuDto.idParent },
      });
      if (!parent) {
        throw new NotFoundException(
          this.i18n.translate('translate.parent_menu_not_found'),
        );
      }
    }

    const existMenuByAlias = await this.menuRepository.findOne({
      where: {
        idModule: menuDto.idModule,
        alias: menuDto.alias,
      },
    });

    if (existMenuByAlias) {
      throw new ConflictException(
        this.i18n.translate('translate.menu_found_by_alias', {
          args: { alias: menuDto.alias },
        }),
      );
    }

    const newMenu = this.menuRepository.create(
      menuDto as any,
    ) as unknown as MenusSchema;
    return await this.menuRepository.save(newMenu);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: MenusSchema[];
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

    let queryBuilder = this.menuRepository
      .createQueryBuilder('menu')
      .leftJoinAndSelect('menu.module', 'module')
      .leftJoinAndSelect('menu.parent', 'parent');

    if (search) {
      const searchFields = [
        'menu.label',
        'menu.alias',
        'module.name',
        'module.alias',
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
        const column = key.includes('.') ? key : `menu.${key}`;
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
        : `menu.${sortField}`;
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

  async findOne(id: string): Promise<MenusSchema> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['module', 'parent'],
    });

    if (!menu) {
      throw new NotFoundException(
        this.i18n.translate('translate.menu_not_found'),
      );
    }
    return menu;
  }

  async findOneByCriteria(
    param: FindOptionsWhere<MenusSchema>,
  ): Promise<MenusSchema> {
    const menu = await this.menuRepository.findOne({
      where: param,
      relations: ['module', 'parent'],
    });

    if (!menu) {
      throw new NotFoundException(
        this.i18n.translate('translate.menu_not_found'),
      );
    }
    return menu;
  }

  async update(id: string, updateMenuDto: MenusDto): Promise<MenusSchema> {
    const menu = await this.findOne(id);
    const updatedMenu = this.menuRepository.merge(menu, updateMenuDto as any);
    return await this.menuRepository.save(updatedMenu);
  }

  async findByApplication(idApplication: string) {
    return this.menuRepository
      .createQueryBuilder('menu')
      .innerJoinAndSelect('menu.module', 'module')
      .where('module.idApplication = :idApplication', { idApplication })
      .andWhere('module.status = :status', { status: 'A' })
      .andWhere('menu.status = :status', { status: 'A' })
      .orderBy('module.createdAt', 'ASC')
      .addOrderBy('menu.createdAt', 'ASC')
      .getMany();
  }
  async toggleStatus(id: string): Promise<MenusSchema> {
    const menu = await this.menuRepository.findOne({ where: { id } });

    if (!menu) {
      throw new NotFoundException(`menu with ID ${id} not found`);
    }

    menu.status = menu.status === 'A' ? 'I' : 'A';

    return await this.menuRepository.save(menu);
  }
}
