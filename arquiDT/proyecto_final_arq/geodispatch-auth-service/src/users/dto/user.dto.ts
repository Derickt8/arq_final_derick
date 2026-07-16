import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsUUID,
  IsEmail,
  IsDateString,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({
    description: 'ID de la Empresa asociada',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsNotEmpty()
  @IsUUID()
  @Length(1, 300)
  readonly idCompany: string;

  @ApiPropertyOptional({
    description: 'ID del Manager asociado',
    example: 'b1ffbc99-8c0b-4ef8-aa6d-5bb9bd380b22',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  @Length(1, 300)
  idUserManager?: string;

  @ApiProperty({
    description: 'Nombre de usuario',
    example: 'jvelez',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  username: string;

  @ApiProperty({
    description: 'Nombres del usuario',
    example: 'José',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 100)
  firstName: string;

  @ApiProperty({
    description: 'Apellidos del usuario',
    example: 'Vélez',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 100)
  lastName: string;

  @ApiProperty({
    description: 'Cédula de Identidad',
    example: '1312345678',
  })
  @IsNotEmpty()
  @IsString()
  @Length(10, 10)
  identification: string;

  @ApiProperty({
    description: 'Código de Pais',
    minLength: 1,
    maxLength: 5,
    required: false,
    example: '+593',
  })
  @IsOptional()
  @IsString()
  @Length(1, 5)
  readonly countryCode: string;

  @ApiProperty({
    description: 'Número de celular',
    example: '0991234567',
  })
  @IsNotEmpty()
  @IsString()
  @Length(10, 10)
  phoneNumber: string;

  @ApiProperty({
    description: 'Correo electrónico',
    example: 'jose.velez@raphasoft.com',
  })
  @IsNotEmpty()
  @IsEmail()
  @Length(1, 150)
  mail: string;

  @ApiProperty({
    description: 'Fecha de nacimiento',
    example: '1990-04-21',
  })
  @IsNotEmpty()
  @IsDateString()
  @Length(10, 10)
  dateOfBirth: string;

  @ApiPropertyOptional({
    description: 'Foto de perfil',
    example: 'https://example.com/avatar.png',
  })
  @IsOptional()
  @IsString()
  @Length(1, 300)
  profilePic?: string;

  @ApiPropertyOptional({
    description: 'ID del archivo de foto de perfil en Google Drive',
  })
  @IsOptional()
  @IsString()
  @Length(1, 300)
  profilePicDriveId?: string;

  @ApiPropertyOptional({
    description: 'Código temporal',
    minLength: 1,
    maxLength: 50,
    required: false,
    example: 'TEMP-456',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  readonly codeTemp?: string;

  @ApiPropertyOptional({
    description: 'Estado del usuario',
    default: 'A',
    example: 'A',
  })
  @IsOptional()
  @IsString()
  @Length(1, 1)
  readonly status?: string;
}
export class UserSummaryResponseDto {
    @ApiProperty({
        description: 'Identificador del resumen',
        example: 1,
    })
    id: number;

    @ApiProperty({
        description: 'Título del resumen',
        example: 'Usuarios activos',
    })
    title: string;

    @ApiProperty({
        description: 'Cantidad asociada al resumen',
        example: 120,
    })
    count: number;

    @ApiProperty({
        description: 'Descripción detallada del resumen',
        example: 'Total de usuarios activos en el sistema',
    })
    description: string;
}
export class UpdateUserDto extends PartialType(UserDto) {}
