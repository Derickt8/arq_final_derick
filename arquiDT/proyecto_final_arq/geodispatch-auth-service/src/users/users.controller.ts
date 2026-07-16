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
    Req,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import {
    ApiBody,
    ApiConsumes,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto, UserDto, UserSummaryResponseDto} from './dto/user.dto';
import { UsersSchema } from '../common/schemas/users.schema';
import { PaginationDto } from '../../utils/pagination.dto';
import { IUser } from '../common/interfaces/user.interface';

@ApiBearerAuth('bearer')
@ApiTags('Users')
@Controller('api/v1/users')
export class UsersController {
  logger = new Logger('UserController logs');

  constructor(private readonly usersService: UsersService) {}

  @Post('create')
  @ApiOperation({ summary: 'create user' })
  @ApiBody({ description: 'Create user', type: UserDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create user',
    type: UserDto,
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: UserDto): Promise<UsersSchema> {
    this.logger.log('Creating user');
    return await this.usersService.create(body);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get my profile' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Authenticated user profile',
    type: UsersSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findMe(@Req() req: any): Promise<UsersSchema> {
    this.logger.log('Get my profile');
    return await this.usersService.findOne(req.user.sub);
  }

  @Get('findAll')
  @ApiOperation({ summary: 'Find all users' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users found',
  })
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<{ data: IUser[]; total: number; page: number; limit: number }> {
    this.logger.log('Finding all users');
    return await this.usersService.findAll(paginationDto);
  }

  @Get('findOne/:id')
  @ApiOperation({ summary: 'FindOne users' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'findOne users',
    type: UsersSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<UsersSchema> {
    this.logger.log(`Finding user with ID: ${id}`);
    return await this.usersService.findOne(id);
  }

  @Get('findOneByCriteria')
  @ApiOperation({ summary: 'FindOne user by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'FindOne user by criteria',
    type: UsersSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdateUserDto>,
  ): Promise<UsersSchema> {
    this.logger.log(`Finding user with criteria: ${JSON.stringify(criteria)}`);
    return await this.usersService.findOneByCriteria(criteria as any);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update my profile' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        mail: { type: 'string' },
        countryCode: { type: 'string' },
        phoneNumber: { type: 'string' },
        dateOfBirth: { type: 'string', format: 'date' },
        profilePic: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('profilePic'))
  @HttpCode(HttpStatus.OK)
  async updateMe(
    @Req() req: any,
    @Body() body: UpdateUserDto,
    @UploadedFile() profilePic?: any,
  ): Promise<UsersSchema> {
    return await this.usersService.update(req.user.sub, body, profilePic);
  }

    @Get('summary/:companyIdentification')
    @ApiOperation({ summary: 'Get users summary dashboard' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Users summary dashboard data',
        type: [UserSummaryResponseDto],
    })
    @HttpCode(HttpStatus.OK)
    async getUsersSummary(
        @Param('companyIdentification') companyIdentification: string,
    ): Promise<UserSummaryResponseDto[]> {
        return await this.usersService.getUsersSummary(
            companyIdentification,
        );
    }

  @Put('update/:id')
  @ApiOperation({ summary: 'Update user' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        idCompany: { type: 'string', format: 'uuid' },
        idUserManager: { type: 'string', format: 'uuid' },
        username: { type: 'string' },
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        identification: { type: 'string' },
        countryCode: { type: 'string' },
        phoneNumber: { type: 'string' },
        mail: { type: 'string' },
        dateOfBirth: { type: 'string', format: 'date' },
        profilePic: {
          type: 'string',
          format: 'binary',
        },
        codeTemp: { type: 'string' },
        status: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('profilePic'))
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() body: UpdateUserDto,
    @UploadedFile() profilePic?: any,
  ): Promise<UsersSchema> {
    this.logger.log(`Updating user with ID: ${id}`);
    return await this.usersService.update(id, body, profilePic);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.usersService.toggleStatus(id);
  }
}