import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderSchema } from '../common/schemas/order.schema';
import { OrderDto, OrderUpdateStatusDto } from './dto/order.dto';
import * as amqp from 'amqplib';

@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);
    private readonly rabbitMqUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    private readonly queueName = 'geodispatch_order_queue';

    constructor(
        @InjectRepository(OrderSchema)
        private readonly orderRepository: Repository<OrderSchema>,
    ) {}

    // Helper to publish events to RabbitMQ broker
    private async publishEvent(eventType: string, eventData: any) {
        try {
            this.logger.log(`Intentando conectar a RabbitMQ en: ${this.rabbitMqUrl}`);
            const connection = await amqp.connect(this.rabbitMqUrl);
            const channel = await connection.createChannel();
            
            await channel.assertQueue(this.queueName, { durable: true });
            
            const message = JSON.stringify({
                event: eventType,
                timestamp: new Date().toISOString(),
                data: eventData
            });

            channel.sendToQueue(this.queueName, Buffer.from(message), { persistent: true });
            this.logger.log(`Evento publicado exitosamente a la cola [${this.queueName}]: ${eventType}`);
            
            await channel.close();
            await connection.close();
        } catch (error: any) {
            // No bloquea la ejecución si RabbitMQ no está disponible, asegurando resiliencia
            this.logger.error(`Error al publicar evento en RabbitMQ: ${error.message}. Procesamiento continuará de forma local.`);
        }
    }

    async create(orderDto: OrderDto): Promise<OrderSchema> {
        this.logger.log('Creando nuevo pedido');
        const newOrder = this.orderRepository.create({
            ...orderDto,
            status: 'PENDING',
        });
        const savedOrder = await this.orderRepository.save(newOrder);
        
        // Disparar evento asíncrono
        await this.publishEvent('order.created', savedOrder);
        
        return savedOrder;
    }

    async findOne(id: string): Promise<OrderSchema> {
        const order = await this.orderRepository.findOne({ where: { id } });
        if (!order) {
            throw new NotFoundException(`Pedido con ID ${id} no encontrado`);
        }
        return order;
    }

    async findAll(): Promise<OrderSchema[]> {
        return this.orderRepository.find({ order: { createdAt: 'DESC' } });
    }

    async updateStatus(id: string, updateDto: OrderUpdateStatusDto): Promise<OrderSchema> {
        this.logger.log(`Actualizando estado de pedido: ${id} -> ${updateDto.status}`);
        const order = await this.findOne(id);
        
        await this.orderRepository.update(id, {
            status: updateDto.status,
            driverName: updateDto.driverName !== undefined ? updateDto.driverName : order.driverName,
            latitude: updateDto.latitude !== undefined ? updateDto.latitude : order.latitude,
            longitude: updateDto.longitude !== undefined ? updateDto.longitude : order.longitude,
        });

        const updatedOrder = await this.findOne(id);
        
        // Disparar evento asíncrono de actualización
        await this.publishEvent('order.updated', updatedOrder);
        
        return updatedOrder;
    }
}
