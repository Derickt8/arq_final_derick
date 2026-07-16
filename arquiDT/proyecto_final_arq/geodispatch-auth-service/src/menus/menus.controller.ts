import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Logger,
  HttpCode,
  HttpStatus,
  Query,
  Put,
  Delete,
} from '@nestjs/common';
import { MenusService } from './menus.service';
import { MenusDto } from './dto/menus.dto';
import {
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger/dist/decorators';
import { MenusSchema } from '../common/schemas/menus.schema';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PaginationDto } from '../../utils/pagination.dto';

@ApiBearerAuth('bearer')
@ApiTags('Menus')
@Controller('api/v1/menus')
export class MenusController {
  logger = new Logger('MenusController logs');
  constructor(private readonly menusService: MenusService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create menu (item de menú u opción)' })
  @ApiBody({ description: 'Create menu', type: MenusDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create menu',
    type: MenusDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: MenusDto): Promise<MenusSchema> {
    this.logger.log('Creating menu');
    return await this.menusService.create(body);
  }

  @Get('findAll')
  @ApiOperation({ summary: 'Find all menus (paginado, con filtros)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findAll menus',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: MenusSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all menus', paginationDto);
    return await this.menusService.findAll(paginationDto);
  }

  @Get('findOne/:id')
  @ApiOperation({
    summary:
      'Find one menu by id (incluye módulo y, si existe, menú padre / hijos)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findOne menu',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<MenusSchema> {
    this.logger.log(`Finding menu with ID: ${id}`);
    return await this.menusService.findOne(id);
  }

  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'Find one menu by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Find one menu by criteria',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<MenusDto>,
  ): Promise<MenusSchema> {
    this.logger.log(`Finding menu with criteria: ${JSON.stringify(criteria)}`);
    return await this.menusService.findOneByCriteria(criteria);
  }

  @Put('update/:id')
  @ApiOperation({ summary: 'Update menu' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Update menu',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: MenusDto,
  ): Promise<MenusSchema> {
    this.logger.log(`Updating menu with ID: ${id}`);
    return await this.menusService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.menusService.toggleStatus(id);
  }
}
