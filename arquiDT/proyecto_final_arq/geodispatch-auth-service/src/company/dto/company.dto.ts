import {
  IsNotEmpty,
  IsString,
  Length,
  IsOptional,
  IsEmail,
  Matches,
  IsIn,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

/** CREATE */
export class CompanyDto {
  @ApiProperty({ description: 'Business name', example: 'EMPRESA DEMO S.A.' })
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  readonly businessName: string;

  @ApiProperty({
    description: 'Identification (RUC/CI)',
    example: '1790012345001',
  })
  @IsNotEmpty()
  @IsString()
  @Length(10, 13)
  @Matches(/^\d+$/, { message: 'identification must contain only digits' })
  readonly identification: string;

  @ApiProperty({ description: 'Address', example: 'AV. TEST #001' })
  @IsNotEmpty()
  @IsString()
  @Length(1, 500)
  readonly address: string;

  @ApiProperty({
    description: 'Mobile (optional)',
    example: '0999999999',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(10, 15)
  readonly mobile?: string;

  @ApiProperty({
    description: 'Phone (optional)',
    example: '022345678',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(7, 15)
  readonly phone?: string;

  @ApiProperty({ description: 'Email', example: 'admin@empresa.com' })
  @IsNotEmpty()
  @IsEmail()
  @Length(1, 150)
  readonly mail: string;

  @ApiProperty({
    description: 'Website (optional)',
    example: 'https://empresa.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  readonly web?: string;

  @ApiProperty({
    description: 'Facebook (optional)',
    example: 'https://facebook.com/empresa',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  readonly facebook?: string;

  @ApiProperty({
    description: 'Instagram (optional)',
    example: 'https://instagram.com/empresa',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  readonly instagram?: string;

  @ApiProperty({
    description: 'Twitter/X (optional)',
    example: 'https://x.com/empresa',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  readonly twitter?: string;

  @ApiProperty({
    description: 'Logo path (optional)',
    example: 'https://cdn.com/logo.png',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  readonly pathLogo?: string;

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
}

/** UPDATE (parcial) */
export class UpdateCompanyDto extends PartialType(CompanyDto) {}
