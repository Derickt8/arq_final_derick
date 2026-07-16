import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class SigninDto {
  @ApiProperty({
    description: 'Alias Application',
    required: true,
    example: 'APP-AGE',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  readonly alias: string;
  @ApiProperty({
    description: 'Identification user',
    minLength: 1,
    maxLength: 10,
    required: true,
    example: '9999999999',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 10)
  readonly identification: string;
  @ApiProperty({
    description: 'Password user',
    minLength: 1,
    maxLength: 50,
    required: true,
    example: 'jfonseca123.',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  readonly password: string;
}
