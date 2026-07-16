import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsOptional,
  IsArray,
  Length,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class PermissionDto {
  @ApiProperty({
    description: 'Nombre del permiso',
    example: 'GESTION_USUARIOS_LECTURA',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiProperty({
    description: 'Acciones permitidas (array de strings)',
    example: ['READ', 'WRITE'],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  readonly action: string[];

  @ApiProperty({
    description: 'Módulo técnico al que pertenece',
    example: 'ADMIN_MODULE',
    default: 'POA_MODULE',
  })
  @IsOptional()
  @IsString()
  readonly module?: string;

  @ApiProperty({
    description: 'ID del Rol asociado',
    required: true,
    example: '54e9f294-9b35-40b5-ba64-3a9cd86e9c51',
  })
  @IsNotEmpty()
  @IsUUID()
  readonly idRole: string;

  @ApiProperty({
    description: 'ID del Menú asociado',
    required: true,
    example: '0a6921b3-dfa3-4bd3-b2f1-69b3b4ee3d94',
  })
  @IsNotEmpty()
  @IsUUID()
  readonly idMenu: string;

  @ApiProperty({
    description: 'Estado del permiso (A=Activo, I=Inactivo)',
    example: 'A',
    default: 'A',
  })
  @IsOptional()
  @IsString()
  @Length(1, 1)
  readonly status?: string;
}

export class UpdatePermissionDto extends PartialType(PermissionDto) {}
