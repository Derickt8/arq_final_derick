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

export class MenusDto {
  @ApiProperty({
    description: 'ID del módulo asociado',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  @IsNotEmpty()
  @IsUUID()
  readonly idModule: string;

  @ApiProperty({
    description: 'ID del menú padre (nulo si es un menú de primer nivel)',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  readonly idParent?: string;

  @ApiProperty({
    description: 'Etiqueta del menú que visualiza el usuario',
    example: 'Reportes de Ventas',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly label: string;

  @ApiProperty({
    description: 'Alias interno para identificar el menú en el código',
    example: 'REPORTS_SALES',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly alias: string;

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
    description: 'Indica si el registro está activo en la base de datos',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  readonly isActiveRecord?: boolean;
}

export class UpdateMenusDto extends PartialType(MenusDto) {}
