import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsUUID,
  Length,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class RoleDto {
  @ApiProperty({
    description: 'ID de la aplicación asociada',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  @IsNotEmpty()
  @IsUUID()
  readonly idApplication: string;

  @ApiProperty({
    description: 'Nombre del rol',
    example: 'Administrador de Sistema',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiProperty({
    description: 'Descripción detallada de las funciones del rol',
    example: 'Acceso total a la configuración y gestión de usuarios',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(1, 300)
  readonly description?: string;

  @ApiProperty({
    description: 'Estado del rol (A: Activo, I: Inactivo)',
    example: 'A',
    required: false,
    default: 'A',
  })
  @IsOptional()
  @IsString()
  @Length(1, 1)
  readonly status?: string;
}

export class UpdateRoleDto extends PartialType(RoleDto) {}
