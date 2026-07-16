import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanySchema } from '../common/schemas/company.schema';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { CompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { PaginationDto } from '../../utils/pagination.dto';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(CompanySchema)
    private readonly companyRepository: Repository<CompanySchema>,
    private readonly i18n: I18nService,
  ) {}

  async create(companyDto: CompanyDto): Promise<CompanySchema> {
    const existByIdentification = await this.companyRepository.findOne({
      where: {
        identification: companyDto.identification,
      },
    });

    if (existByIdentification) {
      throw new ConflictException(
        this.i18n.translate('translate.company_found_by_identification', {
          args: {
            identification: companyDto.identification,
          },
        }),
      );
    }

    const existByMail = await this.companyRepository.findOne({
      where: {
        mail: companyDto.mail,
      },
    });

    if (existByMail) {
      throw new ConflictException(
        this.i18n.translate('translate.company_found_by_mail', {
          args: {
            mail: companyDto.mail,
          },
        }),
      );
    }

    const newCompany = this.companyRepository.create(
      companyDto as any,
    ) as unknown as CompanySchema;
    return await this.companyRepository.save(newCompany);
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: CompanySchema[];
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

    let queryBuilder = this.companyRepository.createQueryBuilder('company');

    if (search) {
      const searchFields = [
        'company.businessName',
        'company.identification',
        'company.address',
        'company.mobile',
        'company.phone',
        'company.mail',
        'company.web',
        'company.facebook',
        'company.instagram',
        'company.twitter',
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
        const column = key.includes('.') ? key : `company.${key}`;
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
        : `company.${sortField}`;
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

  async findOne(id: string): Promise<CompanySchema> {
    const company = await this.companyRepository.findOne({
      where: { id },
    });
    if (!company)
      throw new NotFoundException(
        this.i18n.translate('translate.company_not_found'),
      );
    return company;
  }

  async update(
    id: string,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<CompanySchema> {
    const company = await this.companyRepository.findOne({ where: { id } });

    if (!company) {
      throw new NotFoundException(
        this.i18n.translate('translate.company_not_found', {
          args: { id },
        }),
      );
    }

    const existByIdentification = await this.companyRepository.findOne({
      where: {
        identification: updateCompanyDto.identification,
        id: Not(id),
      },
    });

    if (existByIdentification) {
      throw new ConflictException(
        this.i18n.translate('translate.company_found_by_identification', {
          args: {
            identification: updateCompanyDto.identification,
          },
        }),
      );
    }

    const existByMail = await this.companyRepository.findOne({
      where: {
        mail: updateCompanyDto.mail,
        id: Not(id),
      },
    });

    if (existByMail) {
      throw new ConflictException(
        this.i18n.translate('translate.company_found_by_mail', {
          args: {
            mail: updateCompanyDto.mail,
          },
        }),
      );
    }

    const updatedCompany = this.companyRepository.merge(
      company,
      updateCompanyDto as any,
    );
    return await this.companyRepository.save(updatedCompany);
  }

  async findOneByCriteria(
    param: FindOptionsWhere<CompanySchema>,
  ): Promise<CompanySchema> {
    const company = await this.companyRepository.findOneBy(param);
    if (!company)
      throw new NotFoundException(
        this.i18n.translate('translate.company_not_found'),
      );
    return company;
  }
  async toggleStatus(id: string): Promise<CompanySchema> {
    const company = await this.companyRepository.findOne({ where: { id } });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    company.status = company.status === 'A' ? 'I' : 'A';

    return await this.companyRepository.save(company);
  }
}
