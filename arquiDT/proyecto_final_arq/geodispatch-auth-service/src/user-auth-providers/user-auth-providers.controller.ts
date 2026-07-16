import {Body, Controller, Get, HttpCode, HttpStatus, Logger, Param, Post, Put, Query} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {PaginationDto} from "../../utils/pagination.dto";
import {UserAuthProvidersService} from "./user-auth-providers.service";
import {UpdateUserAuthProviderDto, UserAuthProviderDto} from "./dto/user-auth-providers.dto";
import {UserAuthProviderSchema} from "../common/schemas/userAuthProvider.schema";

@ApiBearerAuth('bearer')
@ApiTags('User Auth Providers')
@Controller('api/v1/user-auth-providers')
@Controller('user-auth-providers')
export class UserAuthProvidersController {
  logger = new Logger('UserAuthProvidersController logs');
  constructor(
    private readonly userAuthProvidersService: UserAuthProvidersService,
  ) {}
  @Post('create')
  @ApiOperation({ summary: 'create user auth provider' })
  @ApiBody({
    description: 'Create user auth provider',
    type: UserAuthProviderDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create user auth provider',
    type: UserAuthProviderDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(
    @Body() body: UserAuthProviderDto,
  ): Promise<UserAuthProviderSchema> {
    this.logger.log('Creating user auth provider');
    return await this.userAuthProvidersService.create(body);
  }
  @Get('findAll')
  @ApiOperation({ summary: 'Find all users auth provider' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'users auth providers found',
  })
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<{
    data: UserAuthProviderSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all users auth provider');
    return await this.userAuthProvidersService.findAll(paginationDto);
  }
  @Get('findOne/:id')
  @ApiOperation({ summary: 'Find one users auth provider' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'find one users auth provider',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<UserAuthProviderSchema> {
    this.logger.log(`Finding users auth provider with ID: ${id}`);
    return await this.userAuthProvidersService.findOne(id);
  }
  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'FindOne users auth provider by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'FindOne users auth provider by criteria',
    type: UserAuthProviderSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdateUserAuthProviderDto>,
  ): Promise<UserAuthProviderSchema> {
    this.logger.log(
      `Finding users auth provider with criteria: ${JSON.stringify(criteria)}`,
    );
    return await this.userAuthProvidersService.findOneByCriteria(
      criteria as any,
    );
  }
  @Put('update/:id')
  @ApiOperation({ summary: 'Update user auth provider' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'update user auth provider',
    type: String,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateUserAuthProviderDto,
  ): Promise<UserAuthProviderSchema> {
    this.logger.log(`Updating user auth provider with ID: ${id}`);
    return await this.userAuthProvidersService.update(id, body);
  }
}
