import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ModuleDto } from './dto/module.dto';
import { UpdateModuleDto } from './dto/module.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ModuleSchema } from '../common/schemas/modules.schema';
import { FindOptionsWhere, Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { PaginationDto } from '../../utils/pagination.dto';
import { ApplicationsSchema } from '../common/schemas/applications.schema';
import { CompanySchema } from '../common/schemas/company.schema';

@Injectable()
export class ModulesService {
  constructor(
    @InjectRepository(ModuleSchema)
    private readonly modulesRepository: Repository<ModuleSchema>,
    @InjectRepository(ApplicationsSchema)
    private readonly applicationsRepository: Repository<ApplicationsSchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(modulesDto: ModuleDto): Promise<ModuleSchema> {
    const application = await this.applicationsRepository.findOne({
      where: {
        id: modulesDto.idApplication,
      },
    });

    if (!application) {
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found'),
      );
    }

    const existModuleByAlias = await this.modulesRepository.findOne({
      where: {
        alias: modulesDto.alias,
        idApplication: modulesDto.idApplication,
      },
    });

    if (existModuleByAlias) {
      throw new ConflictException(
        this.i18n.translate('translate.module_found_by_alias', {
          args: { alias: modulesDto.alias },
        }),
      );
    }

    const existModuleByName = await this.modulesRepository.findOne({
      where: {
        name: modulesDto.name,
        idApplication: modulesDto.idApplication,
      },
    });

    if (existModuleByName) {
      throw new ConflictException(
        this.i18n.translate('translate.module_found_by_name', {
          args: { name: modulesDto.name },
        }),
      );
    }

    const newModule = this.modulesRepository.create(modulesDto);
    return await this.modulesRepository.save(newModule);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: ModuleSchema[];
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

    let queryBuilder = this.modulesRepository.createQueryBuilder('module');

    if (search) {
      const searchFields = [
        'module.name',
        'module.alias',
        'module.description',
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
        const column = key.includes('.') ? key : `module.${key}`;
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
        : `module.${sortField}`;
      queryBuilder = queryBuilder.orderBy(
        orderColumn,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    }

    queryBuilder = queryBuilder.skip((page - 1) * limit).take(limit);
    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<ModuleSchema> {
    const module = await this.modulesRepository.findOne({
      where: { id },
    });

    if (!module) {
      throw new NotFoundException(
        this.i18n.translate('translate.module_not_found'),
      );
    }
    return module;
  }

  async update(
    id: string,
    updateModuleDto: UpdateModuleDto,
  ): Promise<ModuleSchema> {
    const module = await this.findOne(id);
    const updated = Object.assign(module, updateModuleDto);
    return await this.modulesRepository.save(updated);
  }

  async findOneByCriteria(
    param: FindOptionsWhere<ModuleSchema>,
  ): Promise<ModuleSchema> {
    const module = await this.modulesRepository.findOneBy(param);
    if (!module) {
      throw new NotFoundException(
        this.i18n.translate('translate.module_not_found'),
      );
    }
    return module;
  }
  async toggleStatus(id: string): Promise<ModuleSchema> {
    const module = await this.modulesRepository.findOne({ where: { id } });

    if (!module) {
      throw new NotFoundException(`module with ID ${id} not found`);
    }

    module.status = module.status === 'A' ? 'I' : 'A';

    return await this.modulesRepository.save(module);
  }
}
