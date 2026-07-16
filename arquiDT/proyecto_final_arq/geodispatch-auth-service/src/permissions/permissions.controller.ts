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
import { PermissionsService } from './permissions.service';
import { PermissionsSchema } from '../common/schemas/permissions.schema';
import { PaginationDto } from '../../utils/pagination.dto';
import { PermissionDto, UpdatePermissionDto } from './dto/permissions.dto';

@ApiBearerAuth('bearer')
@ApiTags('Permissions')
@Controller('api/v1/permissions')
export class PermissionsController {
  logger = new Logger('PermissionsController logs');
  constructor(private readonly permissionsService: PermissionsService) {}
  @Post('create')
  @ApiOperation({ summary: 'Create permission' })
  @ApiBody({
    description: 'Create permission',
    type: PermissionDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission created successfully',
    type: PermissionDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: PermissionDto): Promise<PermissionsSchema> {
    this.logger.log('Creating permission');
    return await this.permissionsService.create(body);
  }
  @Get('findAll')
  @ApiOperation({ summary: 'Find all permissions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of permissions with pagination',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: PermissionsSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all permissions', paginationDto);
    return await this.permissionsService.findAll(paginationDto);
  }
  @Get('findOne/:id')
  @ApiOperation({ summary: 'Find one permission by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Single permission result',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<PermissionsSchema> {
    this.logger.log(`Finding permission with ID: ${id}`);
    return await this.permissionsService.findOne(id);
  }

  /** FIND ONE BY CRITERIA */
  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'Find one permission by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission found using search criteria',
    type: PermissionsSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdatePermissionDto>,
  ): Promise<PermissionsSchema> {
    this.logger.log(
      `Finding permission with criteria: ${JSON.stringify(criteria)}`,
    );
    return await this.permissionsService.findOneByCriteria(criteria as any);
  }

  /** UPDATE */
  @Put('update/:id')
  @ApiOperation({ summary: 'Update permission' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission updated successfully',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdatePermissionDto,
  ): Promise<PermissionsSchema> {
    this.logger.log(`Updating permission with ID: ${id}`);
    return await this.permissionsService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.permissionsService.toggleStatus(id);
  }
}
