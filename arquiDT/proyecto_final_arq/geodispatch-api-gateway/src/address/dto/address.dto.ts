import {
    IsNotEmpty,
    Length,
    IsString,
    IsOptional,
    IsBoolean,
    IsUUID,
    IsNumber,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class AddressDto {
    @ApiProperty({
        description: 'ID del usuario asociado a la dirección',
        required: true,
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly idUser: string;

    @ApiProperty({
        description: 'Dirección completa registrada por el usuario',
        minLength: 1,
        maxLength: 500,
        required: true,
        example: 'Casa1, US-MTV-CYD1, Mountain View, California, 94041, United States',
    })
    @IsNotEmpty()
    @IsString()
    @Length(1, 500)
    readonly address: string;

    @ApiProperty({
        description: 'Alias de la dirección, por ejemplo Home, Work u otro',
        required: false,
        example: 'Work',
    })
    @IsOptional()
    @IsString()
    @Length(1, 50)
    readonly addressAs?: string;

    @ApiProperty({
        description: 'Referencia adicional o punto cercano de ubicación',
        required: false,
        example: '',
    })
    @IsOptional()
    @IsString()
    @Length(0, 300)
    readonly landmark?: string;

    @ApiProperty({
        description: 'Localidad, sector o ciudad de referencia',
        required: false,
        example: 'Mountain View',
    })
    @IsOptional()
    @IsString()
    @Length(1, 150)
    readonly locality?: string;

    @ApiProperty({
        description: 'Latitud geográfica de la dirección',
        required: false,
        example: 37.39704730355984,
    })
    @IsOptional()
    @IsNumber()
    readonly latitude?: number;

    @ApiProperty({
        description: 'Longitud geográfica de la dirección',
        required: false,
        example: -122.08417164042258,
    })
    @IsOptional()
    @IsNumber()
    readonly longitude?: number;

    @ApiProperty({
        description: 'Indica si la dirección es la principal o predeterminada del usuario',
        default: false,
        example: false,
    })
    @IsOptional()
    @IsBoolean()
    readonly isDefault?: boolean;
}

export class AddressUpdateDto extends PartialType(AddressDto) {}