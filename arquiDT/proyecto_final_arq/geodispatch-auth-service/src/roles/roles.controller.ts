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
import {ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags} from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { RoleDto, UpdateRoleDto } from './dto/roles.dto';
import { RolesSchema } from '../common/schemas/roles.schema';
import { PaginationDto } from '../../utils/pagination.dto';

@ApiBearerAuth('bearer')
@ApiTags('Roles')
@Controller('api/v1/roles')
export class RolesController {
  logger = new Logger('RolesController logs');
  constructor(private readonly rolesService: RolesService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create role' })
  @ApiBody({ description: 'Create role', type: RoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create role',
    type: RoleDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: RoleDto): Promise<RolesSchema> {
    this.logger.log('Creating role');
    return await this.rolesService.create(body);
  }
  @Get('findAll')
  @ApiOperation({ summary: 'Find all roles' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findAll roles',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: RolesSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all roles', paginationDto);
    return await this.rolesService.findAll(paginationDto);
  }
  @Get('findOne/:id')
  @ApiOperation({ summary: 'Find one role' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findOne role',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<RolesSchema> {
    this.logger.log(`Finding role with ID: ${id}`);
    return await this.rolesService.findOne(id);
  }
  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'Find one role by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'FindOne role by criteria',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdateRoleDto>,
  ): Promise<RolesSchema> {
    this.logger.log(`Finding role with criteria: ${JSON.stringify(criteria)}`);
    return await this.rolesService.findOneByCriteria(criteria);
  }
  @Put('update/:id')
  @ApiOperation({ summary: 'Update role' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Update role',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateRoleDto,
  ): Promise<RolesSchema> {
    this.logger.log(`Updating role with ID: ${id}`);
    return await this.rolesService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.rolesService.toggleStatus(id);
  }
}
