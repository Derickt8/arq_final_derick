import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

export class ModuleDto {
  @ApiProperty({
    description: 'ID de la Aplicación a la que pertenece el módulo',
    example: '243f0682-494b-4e9a-8587-47afc6d92a84',
    required: true,
  })
  @IsNotEmpty()
  @IsUUID()
  readonly idApplication: string;

  @ApiProperty({
    description: 'Nombre del módulo',
    example: 'Gestión de POA',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiProperty({
    description: 'Alias único para identificar el módulo',
    example: 'MOD_POA',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly alias: string;

  @ApiProperty({
    description: 'Descripción detallada de la funcionalidad',
    example: 'Módulo encargado de la planificación operativa anual',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  readonly description: string;

  @ApiProperty({
    description: 'Status (A: Active, I: Inactive)',
    example: 'A',
    required: false,
    default: 'A',
  })
  @IsOptional()
  @IsString()
  @IsIn(['A', 'I'])
  readonly status?: string;

  @ApiProperty({
    description: 'Indica si el módulo está registrado y activo',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  readonly isRegistered?: boolean;
}

export class UpdateModuleDto extends PartialType(ModuleDto) {}
