import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    Post,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AddressService } from './address.service';
import { AddressDto, GeofenceCheckDto } from './dto/address.dto';
import { AddressSchema } from '../common/schemas/address.schema';

@ApiTags('Addresses')
@Controller('api/v1/addresses')
export class AddressController {
    private readonly logger = new Logger(AddressController.name);

    constructor(private readonly addressService: AddressService) {}

    @Post()
    @ApiOperation({ summary: 'Registrar una nueva dirección' })
    @ApiBody({ type: AddressDto })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Dirección registrada exitosamente',
        type: AddressSchema,
    })
    async create(@Body() body: AddressDto): Promise<AddressSchema> {
        this.logger.log('Creando dirección');
        return this.addressService.create(body);
    }

    @Get('user/:idUser')
    @ApiOperation({ summary: 'Obtener todas las direcciones de un usuario' })
    @ApiResponse({
        status: HttpStatus.OK,
        type: [AddressSchema],
    })
    async findByUser(@Param('idUser') idUser: string): Promise<AddressSchema[]> {
        return this.addressService.findByUser(idUser);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener detalles de una dirección' })
    @ApiResponse({
        status: HttpStatus.OK,
        type: AddressSchema,
    })
    async findOne(@Param('id') id: string): Promise<AddressSchema> {
        return this.addressService.findOne(id);
    }

    @Post('validate')
    @ApiOperation({ summary: 'Normalizar y geocodificar dirección' })
    @ApiBody({ schema: { type: 'object', properties: { address: { type: 'string', example: 'Av. Shyris, Quito' } } } })
    @HttpCode(HttpStatus.OK)
    async validateAddress(@Body('address') address: string) {
        // Ejecuta la geocodificación
        const geo = (this.addressService as any).mockGeocode(address);
        return {
            valid: true,
            formattedAddress: `${address}, Ecuador`,
            latitude: geo.latitude,
            longitude: geo.longitude
        };
    }

    @Post('geofence')
    @ApiOperation({ summary: 'Comprobar cobertura en geocercas' })
    @ApiBody({ type: GeofenceCheckDto })
    @HttpCode(HttpStatus.OK)
    async checkGeofence(@Body() body: GeofenceCheckDto) {
        return this.addressService.checkGeofence(body.latitude, body.longitude);
    }

    @Post('distance')
    @ApiOperation({ summary: 'Calcular distancia de despacho y costo de envío' })
    @ApiBody({ schema: { type: 'object', properties: { lat1: { type: 'number' }, lon1: { type: 'number' }, lat2: { type: 'number' }, lon2: { type: 'number' } } } })
    @HttpCode(HttpStatus.OK)
    async calculateDistance(@Body() body: any) {
        return this.addressService.calculateDistance(body.lat1, body.lon1, body.lat2, body.lon2);
    }
}
