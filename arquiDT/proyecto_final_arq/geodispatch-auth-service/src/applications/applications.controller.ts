import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    Post,
    Put,
    Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags} from '@nestjs/swagger';
import {PaginationDto} from '../../utils/pagination.dto';
import {ApplicationsService} from './applications.service';
import {ApplicationDto, UpdateApplicationDto} from './dto/application.dto';
import { ApplicationsSchema } from '../common/schemas/applications.schema';

@ApiBearerAuth('bearer')
@ApiTags('Applications')
@Controller('api/v1/applications')
export class ApplicationsController {
  logger = new Logger('ApplicationsController logs');

  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post('create')
  @ApiOperation({ summary: 'create application' })
  @ApiBody({ description: 'Create application', type: ApplicationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create application',
    type: ApplicationDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: ApplicationDto): Promise<ApplicationsSchema> {
    this.logger.log('Creating application');
    return await this.applicationsService.create(body);
  }

  @Get('findAll')
  @ApiOperation({ summary: 'Find all applications' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findAll applications',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: ApplicationsSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all applications', paginationDto);
    return await this.applicationsService.findAll(paginationDto);
  }

  @Get('findOne/:id')
  @ApiOperation({ summary: 'FindOne application' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findOne application',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<ApplicationsSchema> {
    this.logger.log(`Finding application with ID: ${id}`);
    return await this.applicationsService.findOne(id);
  }

  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'FindOne application by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'FindOne application by criteria',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: UpdateApplicationDto,
  ): Promise<ApplicationsSchema> {
    this.logger.log(
      `Finding application with criteria: ${JSON.stringify(criteria)}`,
    );
    return await this.applicationsService.findOneByCriteria(criteria);
  }

  @Put('update/:id')
  @ApiOperation({ summary: 'Update application' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'update application',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateApplicationDto,
  ): Promise<ApplicationsSchema> {
    this.logger.log(`Updating application with ID: ${id}`);
    return await this.applicationsService.update(id, body);
  }

  @Get('legal-content/by-type/:type')
  @ApiOperation({
    summary: 'Get legal content by application alias and type',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Legal content found',
  })
  @HttpCode(HttpStatus.OK)
  async findLegalContentByType(
    @Param('type') type: string,
    @Query('alias') alias: string,
    @Query('lang') lang = 'es',
  ) {
    this.logger.log(
      `Finding legal content type=${type}, alias=${alias}, lang=${lang}`,
    );
    return await this.applicationsService.findLegalContentByType(
      type,
      alias,
      lang,
    );
  }
}
