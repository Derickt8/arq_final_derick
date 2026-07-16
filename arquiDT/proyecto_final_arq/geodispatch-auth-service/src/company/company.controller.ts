import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CompanyService } from './company.service';
import { CompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { PaginationDto } from '../../utils/pagination.dto';
import { CompanySchema } from '../common/schemas/company.schema';

@ApiBearerAuth('bearer')
@ApiTags('Companies')
@Controller('api/v1/company')
export class CompanyController {
  logger = new Logger('CompanyController logs');
  constructor(private readonly companyService: CompanyService) {}
  @Post('create')
  @ApiOperation({ summary: 'create company' })
  @ApiBody({ description: 'Create company', type: CompanyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create company',
    type: CompanyDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: CompanyDto): Promise<CompanySchema> {
    this.logger.log('Creating company');
    return await this.companyService.create(body);
  }
  @Get('findAll')
  @ApiOperation({ summary: 'Find all companies' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findAll companies',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: CompanySchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all companies', paginationDto);
    return await this.companyService.findAll(paginationDto);
  }
  @Get('findOne/:id')
  @ApiOperation({ summary: 'FindOne companies' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findOne companies',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<CompanySchema> {
    this.logger.log(`Finding company with ID: ${id}`);
    return await this.companyService.findOne(id);
  }
  @Get('findOneByCriteria')
  async findOneByCriteria(
    @Query() criteria: UpdateCompanyDto,
  ): Promise<CompanySchema> {
    return await this.companyService.findOneByCriteria(criteria as any);
  }
  @Put('update/:id')
  @ApiOperation({ summary: 'Update company' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'update company',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateCompanyDto,
  ): Promise<CompanySchema> {
    this.logger.log(`Updating company with ID: ${id}`);
    return await this.companyService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.companyService.toggleStatus(id);
  }
}
