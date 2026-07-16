import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ContactPageWebDto {
  @ApiProperty({
    description: 'Name customer',
    required: true,
    example: 'Customer 1',
  })
  @IsNotEmpty()
  @IsString()
  readonly name: string;
  @ApiProperty({
    description: 'Number request',
    required: true,
    example: 'CO-20230605-0001',
  })
  @IsOptional()
  @IsString()
  numberRequest: string;
  @ApiProperty({
    description: 'Mail customer',
    required: true,
    example: 'customer@gmail.com',
  })
  @IsNotEmpty()
  @IsString()
  readonly mail: string;
  @ApiProperty({
    description: 'subject request',
    required: true,
    example: 'Attention for customer',
  })
  @IsNotEmpty()
  @IsString()
  readonly msgSubject: string;
  @ApiProperty({
    description: 'Phone customer',
    required: true,
    example: '0939255887',
  })
  @IsNotEmpty()
  @IsString()
  readonly phoneNumber: string;
  @ApiProperty({
    description: 'Message customer',
    required: true,
    example: 'I need a quote',
  })
  @IsNotEmpty()
  @IsString()
  readonly message: string;
  @ApiProperty({
    description: 'Accepted terms and conditions customer',
    required: true,
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  readonly acceptConditions: boolean;
}
