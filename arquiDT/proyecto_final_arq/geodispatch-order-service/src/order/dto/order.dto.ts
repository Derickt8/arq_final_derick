import { IsNotEmpty, IsOptional, IsNumber, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OrderDto {
    @ApiProperty({ description: 'ID of the authenticated customer', example: '13ef3b60-c44a-4bd4-9457-3a13f6ebc9a2' })
    @IsNotEmpty()
    @IsUUID()
    customerId: string;

    @ApiProperty({ description: 'ID of the delivery address', example: '89e1b204-7a5d-4f1b-80de-d39b4bfa4d80' })
    @IsNotEmpty()
    @IsUUID()
    addressId: string;

    @ApiProperty({ description: 'Total price of the order', example: 24.50 })
    @IsNotEmpty()
    @IsNumber()
    totalPrice: number;
}

export class OrderUpdateStatusDto {
    @ApiProperty({ description: 'New status of the order', example: 'DISPATCHED' })
    @IsNotEmpty()
    @IsString()
    status: string;

    @ApiProperty({ description: 'Name of the assigned driver', example: 'Carlos Mendoza', required: false })
    @IsOptional()
    @IsString()
    driverName?: string;

    @ApiProperty({ description: 'Current latitude coordinates of the delivery/driver', example: -0.18025000, required: false })
    @IsOptional()
    @IsNumber()
    latitude?: number;

    @ApiProperty({ description: 'Current longitude coordinates of the delivery/driver', example: -78.46821000, required: false })
    @IsOptional()
    @IsNumber()
    longitude?: number;
}
