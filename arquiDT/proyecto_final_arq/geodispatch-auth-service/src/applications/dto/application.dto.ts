import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateDateColumn } from 'typeorm';

export class ApplicationDto {
  @ApiProperty({
    description: 'Company ID',
    required: true,
    example: 'c8bd6119-b151-45e1-96aa-41c2228c6a94',
  })
  @IsNotEmpty()
  @IsUUID() // Validamos que sea un UUID real
  readonly idCompany: string;

  @ApiProperty({
    description: 'Application name',
    example: 'Sistema de Soporte del Negocio',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiProperty({
    description: 'Application alias',
    example: 'APP-001',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  readonly alias: string;

  @ApiProperty({
    description: 'Application description',
    example: 'Descripción del sistema core',
  })
  @IsNotEmpty()
  @IsString()
  readonly description: string;

  @ApiProperty({
    description: 'Status (A for Active, I for Inactive)',
    example: 'A',
    required: false,
    default: 'A',
  })
  @IsOptional()
  @IsString()
  @Length(1, 1)
  readonly status?: string;

  @CreateDateColumn({ select: false })
  readonly createdAt?: Date;
}

export class UpdateApplicationDto extends PartialType(ApplicationDto) {}
