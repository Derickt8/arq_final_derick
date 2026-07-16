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
} from '@nestjs/common';
import {ApiBody, ApiOperation, ApiResponse, ApiTags} from '@nestjs/swagger';

import {AddressService} from './address.service';
import {AddressDto, AddressUpdateDto} from './dto/address.dto';
import {AddressSchema} from '../common/schemas/address.schema';
import {PaginationDto} from '../../utils/pagination.dto';
import {IAddress} from '../common/interfaces/address.interface';

import type {RequestWithUserDto} from './dto/request_with_user.dto';
import {AddressByMeDto, AddressByMeUpdateDto} from "./dto/address_by_me.dto";

@ApiTags('Address')
@Controller('api/v1/address')
export class AddressController {
    private readonly logger = new Logger(AddressController.name);

    constructor(private readonly addressService: AddressService) {
    }

    @Post()
    @ApiOperation({summary: 'Create address'})
    @ApiBody({
        description: 'Create address',
        type: AddressDto,
    })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Address created',
        type: AddressSchema,
    })
    async create(@Body() body: AddressDto): Promise<AddressSchema> {
        this.logger.log('Creating address');
        return this.addressService.create(body);
    }

    @Get()
    @ApiOperation({summary: 'Find all addresses'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Addresses found',
    })
    @HttpCode(HttpStatus.OK)
    async findAll(
        @Query() paginationDto: PaginationDto,
    ): Promise<{
        data: IAddress[];
        total: number;
        page: number;
        limit: number;
    }> {
        this.logger.log('Finding all addresses');

        return this.addressService.findAll(paginationDto);
    }

    @Post('me')
    @ApiOperation({summary: 'Create address by authenticated user'})
    @ApiBody({
        description: 'Create address by authenticated user',
        type: AddressByMeDto,
    })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Address created successfully',
        type: AddressSchema,
    })
    async createByMe(
        @Req() req: RequestWithUserDto,
        @Body() body: AddressByMeDto,
    ): Promise<AddressSchema> {
        this.logger.log(`Creating address for user ${req.user.sub}`);
        return this.addressService.createByMe(
            req.user.sub,
            body,
        );
    }

    @Get('me')
    @ApiOperation({summary: 'Find my addresses'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Authenticated user addresses',
        type: [AddressSchema],
    })
    @HttpCode(HttpStatus.OK)
    async findMyAddresses(
        @Req() req: RequestWithUserDto,
    ): Promise<{ data: IAddress[]; total: number }> {
        const idUser = req.user.sub;
        this.logger.log(
            `Finding addresses for authenticated user ${idUser}`,
        );
        return this.addressService.findByUser(idUser);
    }

    @Put('me/:id')
    @ApiOperation({summary: 'Update address by authenticated user'})
    @ApiBody({
        description: 'Update address by authenticated user',
        type: AddressByMeUpdateDto,
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Address updated successfully',
        type: AddressSchema,
    })
    async updateByMe(
        @Req() req: RequestWithUserDto,
        @Param('id') id: string,
        @Body() body: AddressByMeUpdateDto,
    ): Promise<AddressSchema> {
        this.logger.log(`Updating address ${id} for user ${req.user.sub}`);
        return this.addressService.updateByMe(
            req.user.sub,
            id,
            body,
        );
    }

    @Delete('me/:id')
    @ApiOperation({summary: 'Delete address by authenticated user'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Address deleted successfully',
    })
    async deleteByMe(
        @Req() req: RequestWithUserDto,
        @Param('id') id: string,
    ): Promise<{ success: boolean; message: string }> {
        this.logger.log(`Deleting address ${id} for user ${req.user.sub}`);
        return this.addressService.deleteByMe(
            req.user.sub,
            id,
        );
    }

    @Put('me/:id/default')
    @ApiOperation({
        summary: 'Set default address by authenticated user',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Default address updated successfully',
        type: AddressSchema,
    })
    async setDefaultByMe(
        @Req() req: RequestWithUserDto,
        @Param('id') id: string,
    ): Promise<AddressSchema> {
        this.logger.log(`Setting default address ${id} for user ${req.user.sub}`);
        return this.addressService.setDefaultByMe(
            req.user.sub,
            id,
        );
    }

    @Get('user/:idUser')
    @ApiOperation({summary: 'Find addresses by user'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Addresses found by user',
        type: [AddressSchema],
    })
    @HttpCode(HttpStatus.OK)
    async findByUser(
        @Param('idUser') idUser: string,
    ): Promise<{ data: IAddress[]; total: number }> {
        this.logger.log(`Finding addresses for user ID: ${idUser}`);

        return this.addressService.findByUser(idUser);
    }

    @Get(':id')
    @ApiOperation({summary: 'Find one address'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Address found',
        type: AddressSchema,
    })
    @HttpCode(HttpStatus.OK)
    async findOne(
        @Param('id') id: string,
    ): Promise<AddressSchema> {
        this.logger.log(`Finding address with ID: ${id}`);

        return this.addressService.findOne(id);
    }

    @Put(':id/default/:idUser')
    @ApiOperation({summary: 'Set address as default'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Default address updated',
        type: AddressSchema,
    })
    @HttpCode(HttpStatus.OK)
    async setDefault(
        @Param('id') id: string,
        @Param('idUser') idUser: string,
    ): Promise<AddressSchema> {
        this.logger.log(
            `Setting address ${id} as default for user ${idUser}`,
        );

        return this.addressService.setDefault(id, idUser);
    }

    @Put(':id')
    @ApiOperation({summary: 'Update address'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Address updated',
        type: AddressSchema,
    })
    @HttpCode(HttpStatus.OK)
    async update(
        @Param('id') id: string,
        @Body() body: AddressUpdateDto,
    ): Promise<AddressSchema> {
        this.logger.log(`Updating address with ID: ${id}`);

        return this.addressService.update(id, body);
    }

    @Delete(':id')
    @ApiOperation({summary: 'Delete address'})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Address deleted',
        type: AddressSchema,
    })
    @HttpCode(HttpStatus.OK)
    async delete(
        @Param('id') id: string,
    ): Promise<AddressSchema> {
        this.logger.log(`Deleting address with ID: ${id}`);

        return this.addressService.delete(id);
    }
}