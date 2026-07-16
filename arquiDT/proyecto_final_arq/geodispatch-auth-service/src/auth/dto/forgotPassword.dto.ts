import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({
    description: 'Email user',
    required: true,
    example: 'test@email.com',
  })
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  readonly mail: string;
  @ApiProperty({
    description: 'URL',
    required: true,
    example: 'http://localhost:4250/reset-password/',
  })
  @IsNotEmpty()
  @IsString()
  readonly url: string;
}
