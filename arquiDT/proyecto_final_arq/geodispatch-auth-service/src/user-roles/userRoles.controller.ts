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
import { UserRolesService } from './userRoles.service';
import { UserRolesSchema } from '../common/schemas/usersRoles.schema';
import { PaginationDto } from '../../utils/pagination.dto';
import { UserRoleDto, UpdateUserRoleDto } from './dto/userRoles.dto';

@ApiBearerAuth('bearer')
@ApiTags('User Roles')
@Controller('api/v1/users-roles')
export class UsersRolesController {
  logger = new Logger('UsersRolesController');
  constructor(private readonly usersRolesService: UserRolesService) {}
  @Post('create')
  @ApiOperation({ summary: 'Create a user role' })
  @ApiBody({ description: 'Create user role', type: UserRoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User role created successfully',
    type: UserRolesSchema,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: UserRoleDto): Promise<UserRolesSchema> {
    this.logger.log(`Creating a new role`);
    return await this.usersRolesService.create(body);
  }
  @Get('findAll')
  @ApiOperation({ summary: 'Find all user roles' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns paginated user roles',
    type: PaginationDto,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: UserRolesSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log(`Finding all roles`);
    return await this.usersRolesService.findAll(paginationDto);
  }
  @Get('findOne/:id')
  @ApiOperation({ summary: 'Find a user role by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User role found',
    type: UserRolesSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<UserRolesSchema> {
    this.logger.log(`Finding role with ID: ${id}`);
    return await this.usersRolesService.findOne(id);
  }
  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'Find a user role by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User role found',
    type: UserRolesSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdateUserRoleDto>,
  ): Promise<UserRolesSchema> {
    this.logger.log(`Finding role by criteria: ${JSON.stringify(criteria)}`);
    return await this.usersRolesService.findOneByCriteria(criteria);
  }
  @Put('update/:id')
  @ApiOperation({ summary: 'Update a user role' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User role updated successfully',
    type: UserRolesSchema,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateUserRoleDto,
  ): Promise<UserRolesSchema> {
    this.logger.log(`Updating role with ID: ${id}`);
    return await this.usersRolesService.update(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.usersRolesService.toggleStatus(id);
  }
}
