import {
    IsEmail,
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignUpMobileDto {
    @ApiProperty({
        description: 'UID generado por Firebase Authentication',
        example: 'Hx7ArgJck1XxDNHRGESCEm...',
    })
    @IsNotEmpty()
    @IsString()
    readonly firebaseUid: string;

    @ApiProperty({
        description: 'Nombres del usuario',
        example: 'José Emilio',
    })
    @IsNotEmpty()
    @IsString()
    readonly firstName: string;

    @ApiProperty({
        description: 'Apellidos del usuario',
        example: 'Fonseca Paz',
    })
    @IsNotEmpty()
    @IsString()
    readonly lastName: string;

    @ApiProperty({
        description: 'Correo electrónico del usuario',
        example: 'jose@email.com',
    })
    @IsNotEmpty()
    @IsEmail()
    readonly mail: string;

    @ApiProperty({
        description: 'Código de país',
        example: '+593',
    })
    @IsNotEmpty()
    @IsString()
    readonly countryCode: string;

    @ApiProperty({
        description: 'Número celular sin espacios',
        example: '0939255807',
    })
    @IsNotEmpty()
    @IsString()
    readonly phoneNumber: string;

    @ApiPropertyOptional({
        description: 'Token FCM para notificaciones push',
        example: 'fcm-token...',
    })
    @IsOptional()
    @IsString()
    readonly fcmToken?: string;

    @ApiProperty({
        description: 'Alias de la aplicación',
        example: 'geodispatch-mobile',
    })
    @IsNotEmpty()
    @IsString()
    readonly alias: string;

    @ApiProperty({
        description: 'Rol inicial del usuario móvil',
        example: 'CUSTOMER',
    })
    @IsNotEmpty()
    @IsString()
    readonly role: string;

    @ApiProperty({
        description: 'Empresa por defecto o identificador de empresa',
        example: 'RAPHASOFT',
    })
    @IsNotEmpty()
    @IsString()
    readonly company: string;

    @ApiProperty({
        description: 'Proveedor de autenticación',
        example: 'firebase_email',
        enum: ['firebase_email', 'google', 'apple'],
    })
    @IsNotEmpty()
    @IsString()
    @IsIn(['firebase_email', 'google', 'apple'])
    readonly provider: 'firebase_email' | 'google' | 'apple';
}