import { IsNotEmpty, IsBoolean, IsOptional, IsNumber, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddressDto {
    @ApiProperty({ description: 'ID of the user', example: '1763470973125-uuid' })
    @IsNotEmpty()
    @IsUUID()
    idUser: string;

    @ApiProperty({ description: 'Full address text', example: 'Av. de las Shyris, Quito' })
    @IsNotEmpty()
    @IsString()
    address: string;

    @ApiProperty({ description: 'Alias for the address', example: 'Casa', required: false })
    @IsOptional()
    @IsString()
    addressAs?: string;

    @ApiProperty({ description: 'Reference landmark', example: 'Frente al parque', required: false })
    @IsOptional()
    @IsString()
    landmark?: string;

    @ApiProperty({ description: 'Locality or sector name', example: 'Quito Norte', required: false })
    @IsOptional()
    @IsString()
    locality?: string;

    @ApiProperty({ description: 'Latitude coordinate', example: -0.180653, required: false })
    @IsOptional()
    @IsNumber()
    latitude?: number;

    @ApiProperty({ description: 'Longitude coordinate', example: -78.467834, required: false })
    @IsOptional()
    @IsNumber()
    longitude?: number;

    @ApiProperty({ description: 'Is default address', example: false, default: false })
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}

export class GeofenceCheckDto {
    @ApiProperty({ description: 'Latitude coordinate to check', example: -0.180653 })
    @IsNotEmpty()
    @IsNumber()
    latitude: number;

    @ApiProperty({ description: 'Longitude coordinate to check', example: -78.467834 })
    @IsNotEmpty()
    @IsNumber()
    longitude: number;
}
