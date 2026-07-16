import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Param,
    Post,
    Put,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { OrderDto, OrderUpdateStatusDto } from './dto/order.dto';
import { OrderSchema } from '../common/schemas/order.schema';

@ApiTags('Orders')
@Controller('api/v1/orders')
export class OrderController {
    private readonly logger = new Logger(OrderController.name);

    constructor(private readonly orderService: OrderService) {}

    @Post()
    @ApiOperation({ summary: 'Crear un nuevo pedido' })
    @ApiBody({ type: OrderDto })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Pedido creado exitosamente',
        type: OrderSchema,
    })
    async create(@Body() body: OrderDto): Promise<OrderSchema> {
        this.logger.log('Creando pedido a través de endpoint');
        return this.orderService.create(body);
    }

    @Get()
    @ApiOperation({ summary: 'Obtener todos los pedidos' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Lista de pedidos obtenida',
        type: [OrderSchema],
    })
    @HttpCode(HttpStatus.OK)
    async findAll(): Promise<OrderSchema[]> {
        this.logger.log('Obteniendo lista completa de pedidos');
        return this.orderService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener detalles de un pedido específico' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Pedido encontrado',
        type: OrderSchema,
    })
    async findOne(@Param('id') id: string): Promise<OrderSchema> {
        this.logger.log(`Buscando pedido con ID: ${id}`);
        return this.orderService.findOne(id);
    }

    @Put(':id/status')
    @ApiOperation({ summary: 'Actualizar estado o telemetría del pedido' })
    @ApiBody({ type: OrderUpdateStatusDto })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Estado del pedido actualizado',
        type: OrderSchema,
    })
    async updateStatus(
        @Param('id') id: string,
        @Body() body: OrderUpdateStatusDto,
    ): Promise<OrderSchema> {
        this.logger.log(`Actualizando estado/telemetría del pedido ${id}`);
        return this.orderService.updateStatus(id, body);
    }
}
