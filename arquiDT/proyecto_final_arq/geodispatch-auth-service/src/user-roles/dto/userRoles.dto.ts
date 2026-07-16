import {IsNotEmpty, IsUUID, IsOptional, IsDateString, Length, IsString} from 'class-validator';
import {ApiProperty, PartialType} from '@nestjs/swagger';

export class UserRoleDto {
    @ApiProperty({
        description: 'ID del Usuario (UUID)',
        required: true,
        example: 'd2b2d5fe-7e91-4a6f-a646-b092e2745f19',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly idUser: string;

    @ApiProperty({
        description: 'ID del Rol (UUID)',
        required: true,
        example: 'f3b5c8b3-1a93-45c7-bb67-4e7c6d2130d9',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly idRole: string;

    @ApiProperty({
        description: 'Estado del rol asignado al usuario',
        required: false,
        example: 'A',
    })
    @IsOptional()
    @IsString()
    @Length(1, 1)
    readonly status?: string;

    @ApiProperty({
        description: 'Fecha de creación',
        required: false,
        example: '2026-01-15T10:45:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    readonly createdAt?: Date;

    @ApiProperty({
        description: 'Fecha de última modificación',
        required: false,
        example: '2026-01-15T10:45:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    readonly updatedAt?: Date;
}

export class UpdateUserRoleDto extends PartialType(UserRoleDto) {
}
