import {
    Body,
    Controller, Delete,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query, Req, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import {ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags} from '@nestjs/swagger';
import {PaginationDto} from '../../utils/pagination.dto';
import {UserMobileVerificationSchema} from "../common/schemas/usersMobilVerification.schema";
import {UserMobileVerificationService} from "./user-mobile-verification.service";
import {
    ApproveMobileVerificationDto,
    MobileVerificationDto,
    RejectMobileVerificationDto,
    UpdateMobileVerificationDto
} from "./dto/mobilVerification.dto";
import {FileInterceptor} from "@nestjs/platform-express";
import type {RequestWithUserDto} from "../auth/dto/request_with_user.dto";

@ApiTags('Mobile Verification')
@Controller('api/v1/mobile-verification')
export class MobileVerificationController {
  private readonly logger = new Logger(MobileVerificationController.name);

  constructor(
    private readonly mobileVerificationService: UserMobileVerificationService,
  ) {}

  @Post('request')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('selfieDocument'))
  @HttpCode(HttpStatus.OK)
  async request(
    @Req() req: RequestWithUserDto,
    @Body() body: MobileVerificationDto,
    @UploadedFile() selfieDocument: any,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log('Creating mobile verification request');
    console.log('selfieDocumentAA', selfieDocument);
    console.log('bodyAA', body.identification);
    return this.mobileVerificationService.request(
      req.user.sub,
      body,
      selfieDocument,
    );
  }

  @Get('users/:idUser/status')
  @ApiOperation({ summary: 'Get mobile verification status by user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns mobile verification status by user',
  })
  @HttpCode(HttpStatus.OK)
  async getStatusByUser(
    @Param('idUser', ParseUUIDPipe) idUser: string,
  ): Promise<any> {
    this.logger.log(`Finding mobile verification status for user: ${idUser}`);
    return this.mobileVerificationService.myStatus(idUser);
  }

  @Get()
  @ApiOperation({ summary: 'Get all mobile verification requests' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns paginated mobile verification requests',
  })
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<{
    data: UserMobileVerificationSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    this.logger.log('Finding all mobile verification requests');
    return this.mobileVerificationService.findAll(paginationDto);
  }

  @Get('criteria')
  @ApiOperation({ summary: 'Find mobile verification request by criteria' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Mobile verification request found by criteria',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOneByCriteria(
    @Query() criteria: Partial<UpdateMobileVerificationDto>,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log(
      `Finding mobile verification request by criteria: ${JSON.stringify(criteria)}`,
    );

    return this.mobileVerificationService.findOneByCriteria(criteria);
  }

  @Get('my-status')
  @ApiOperation({ summary: 'Get my mobile verification status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns current user mobile verification status',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async myStatus(
    @Req() req: RequestWithUserDto,
  ): Promise<UserMobileVerificationSchema | null> {
    this.logger.log(
      `Finding mobile verification status for user: ${req.user.sub}`,
    );
    return this.mobileVerificationService.myStatus(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get mobile verification request by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Mobile verification request found',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log(`Finding mobile verification request with ID: ${id}`);
    return this.mobileVerificationService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update mobile verification request' })
  @ApiBody({
    description: 'Mobile verification request update data',
    type: UpdateMobileVerificationDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Mobile verification request updated successfully',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateMobileVerificationDto,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log(`Updating mobile verification request with ID: ${id}`);
    return this.mobileVerificationService.update(id, body);
  }

  @Put('approve/:id')
  @ApiOperation({ summary: 'Approve mobile verification request' })
  @ApiBody({
    description: 'Approve mobile verification request data',
    type: ApproveMobileVerificationDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Mobile verification approved successfully',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ApproveMobileVerificationDto,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log(`Approving mobile verification request with ID: ${id}`);
    return this.mobileVerificationService.approve(id, body.reviewedBy);
  }

  @Put('reject/:id')
  @ApiOperation({ summary: 'Reject mobile verification request' })
  @ApiBody({
    description: 'Reject mobile verification request data',
    type: RejectMobileVerificationDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Mobile verification rejected successfully',
    type: UserMobileVerificationSchema,
  })
  @HttpCode(HttpStatus.OK)
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: RejectMobileVerificationDto,
  ): Promise<UserMobileVerificationSchema> {
    this.logger.log(`Rejecting mobile verification request with ID: ${id}`);
    return this.mobileVerificationService.reject(id, body);
  }
  @Delete('delete/:id')
  async toggleStatus(@Param('id') id: string) {
    return await this.mobileVerificationService.toggleStatus(id);
  }
}