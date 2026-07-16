import { Controller, Get, Post, Body, Patch, Param, Delete, Logger, HttpStatus, HttpCode, Query, Put } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { ModuleDto } from './dto/module.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ModuleSchema } from '../common/schemas/modules.schema';
import { PaginationDto } from '../../utils/pagination.dto';

@ApiBearerAuth('bearer')
@ApiTags('Modules')
@Controller('api/v1/module')
export class ModulesController {
  logger = new Logger('ModulesController logs');
  constructor(private readonly modulesService: ModulesService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new module' })
  @ApiBody({ description: 'Create a new module ', type: ModuleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create a new module',
    type: ModuleDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: ModuleDto): Promise<ModuleSchema> {
    this.logger.log('Creating a new module');
    return await this.modulesService.create(body);
  }

  @Get('findAll')
  @ApiOperation({ summary: 'Find all modules' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of all modules',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() PaginationDto: PaginationDto): Promise<{
    data: ModuleSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all modules', PaginationDto);
    return await this.modulesService.findAll(PaginationDto);
  }

  @Get('findOne/:id')
  @ApiOperation({ summary: 'Find one module by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The found module',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<ModuleSchema> {
    this.logger.log(`Finding module with id: ${id}`);
    return await this.modulesService.findOne(id);
  }

  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'Find one module by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Module found by criteria',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(@Query() criteria: ModuleDto): Promise<ModuleSchema> {
    this.logger.log(
      `Finding module with criteria: ${JSON.stringify(criteria)}`,
    );
    return await this.modulesService.findOneByCriteria(criteria);
  }

  @Put('update/:id')
  @ApiOperation({ summary: 'Update a module by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The updated module',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: ModuleDto,
  ): Promise<ModuleSchema> {
    this.logger.log(`Updating module with ID: ${id}`);
    return await this.modulesService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.modulesService.toggleStatus(id);
  }
}
