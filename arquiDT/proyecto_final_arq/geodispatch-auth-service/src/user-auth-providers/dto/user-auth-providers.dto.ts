import {
    IsNotEmpty,
    IsString,
    IsOptional,
    IsUUID,
    IsBoolean,
    IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class UserAuthProviderDto {
    @ApiProperty({
        description: 'ID del usuario',
        example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly idUser: string;

    @ApiProperty({
        description: 'Proveedor de autenticación',
        example: 'local',
        enum: ['local', 'firebase_email', 'google', 'apple'],
    })
    @IsNotEmpty()
    @IsString()
    @IsIn(['local', 'firebase_email', 'google', 'apple'])
    readonly provider: string;

    @ApiPropertyOptional({
        description: 'UID del proveedor (Firebase, Google, Apple)',
        example: 'Hx7ArgJck1XxDNHRGESCEm...',
    })
    @IsOptional()
    @IsString()
    readonly providerUid?: string;

    @ApiPropertyOptional({
        description: 'UID del proveedor (Firebase, Google, Apple)',
        example: 'Hx7ArgJck1XxDNHRGESCEm...',
    })
    @IsOptional()
    @IsString()
    readonly fcmToken?: string;

    @ApiPropertyOptional({
        description: 'Password en hash (solo provider local)',
        example: '$2b$10$abcd...',
    })
    @IsOptional()
    @IsString()
    readonly passwordHash?: string;

    @ApiPropertyOptional({
        description: 'Correo verificado',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    readonly emailVerified?: boolean;

    @ApiPropertyOptional({
        description: 'Indica si el provider está activo',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    readonly isEnabled?: boolean;
}

export class UpdateUserAuthProviderDto extends PartialType(
    UserAuthProviderDto,
) {}