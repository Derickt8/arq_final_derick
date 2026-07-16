import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApplicationsSchema } from '../common/schemas/applications.schema';
import { FindOptionsWhere, Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { ApplicationDto, UpdateApplicationDto } from './dto/application.dto';
import { PaginationDto } from '../../utils/pagination.dto';
import { CompanySchema } from '../common/schemas/company.schema';
import { IApplication } from '../common/interfaces/application.interface';
import {LegalContentSchema} from "../common/schemas/legalContent.schema";

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(ApplicationsSchema)
    private readonly applicationRepository: Repository<ApplicationsSchema>,
    @InjectRepository(CompanySchema)
    private readonly companyRepository: Repository<CompanySchema>,
    @InjectRepository(LegalContentSchema)
    private readonly legalContentRepository: Repository<LegalContentSchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(applicationDto: ApplicationDto): Promise<ApplicationsSchema> {
    const company = await this.companyRepository.findOne({
      where: { id: applicationDto.idCompany },
    });

    if (!company) {
      throw new NotFoundException(
        this.i18n.translate('translate.company_not_found', {
          args: { idCompany: applicationDto.idCompany },
        }),
      );
    }

    const findApplicationByName = await this.applicationRepository.findOne({
      where: {
        name: applicationDto.name,
        idCompany: applicationDto.idCompany,
      },
    });

    if (findApplicationByName) {
      throw new ConflictException(
        this.i18n.translate('translate.application_found_by_name', {
          args: { name: applicationDto.name },
        }),
      );
    }

    const findApplicationByAlias = await this.applicationRepository.findOne({
      where: {
        alias: applicationDto.alias,
        idCompany: applicationDto.idCompany,
      },
    });

    if (findApplicationByAlias) {
      throw new ConflictException(
        this.i18n.translate('translate.application_found_by_alias', {
          args: { alias: applicationDto.alias },
        }),
      );
    }

    const newApplication = this.applicationRepository.create(applicationDto);
    return await this.applicationRepository.save(newApplication);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: ApplicationsSchema[];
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

    let queryBuilder = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.company', 'company');

    if (search) {
      const searchFields = [
        'application.name',
        'application.description',
        'company.businessName',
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
        const column = key.includes('.') ? key : `application.${key}`;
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
        : `application.${sortField}`;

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

  async findOneParam(
    params: Partial<IApplication>,
  ): Promise<ApplicationsSchema> {
    const filter: FindOptionsWhere<ApplicationsSchema> = {};

    for (const key in params) {
      if (params[key] !== undefined && typeof params[key] !== 'object') {
        filter[key] = params[key];
      }
    }

    const application = await this.applicationRepository.findOne({
      where: filter,
    });

    if (!application) {
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found'),
      );
    }
    return application;
  }

  async findOne(id: string): Promise<ApplicationsSchema> {
    const application = await this.applicationRepository.findOne({
      where: { id },
    });
    if (!application)
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found'),
      );
    return application;
  }

  async update(id: string, updateApplicationDto: UpdateApplicationDto) {
    const application = await this.findOne(id);

    if (
      updateApplicationDto.alias &&
      updateApplicationDto.alias !== application.alias
    ) {
      const existingApp = await this.applicationRepository.findOne({
        where: { alias: updateApplicationDto.alias },
      });

      if (existingApp) {
        throw new ConflictException(
          this.i18n.translate('translate.application_found_by_alias', {
            args: { alias: updateApplicationDto.alias },
          }),
        );
      }
    }

    await this.applicationRepository.update(id, updateApplicationDto);
    return await this.findOne(id);
  }

  async findOneByCriteria(
    param: FindOptionsWhere<ApplicationsSchema>,
  ): Promise<ApplicationsSchema> {
    const application = await this.applicationRepository.findOneBy(param);
    if (!application)
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found'),
      );
    return application;
  }

  async findLegalContentByType(
    type: string,
    alias: string,
    language = 'es',
  ): Promise<LegalContentSchema> {
    if (!alias) {
      throw new NotFoundException(
        this.i18n.translate('translate.application_not_found'),
      );
    }
    const legalContent = await this.legalContentRepository
      .createQueryBuilder('legal')
      .innerJoin(
        ApplicationsSchema,
        'application',
        'application.id = legal.idApplication',
      )
      .where('legal.type = :type', { type })
      .andWhere('legal.language = :language', { language })
      .andWhere('legal.status = :status', { status: 'A' })
      .andWhere('application.alias = :alias', { alias })
      .select([
        'legal.id',
        'legal.idApplication',
        'legal.type',
        'legal.title',
        'legal.content',
        'legal.version',
        'legal.language',
        'legal.publishedAt',
        'legal.status',
        'legal.createdAt',
        'legal.updatedAt',
      ])
      .getOne();

    if (!legalContent) {
      throw new NotFoundException(
        this.i18n.translate('translate.legal_content_not_found'),
      );
    }

    return legalContent;
  }
}
