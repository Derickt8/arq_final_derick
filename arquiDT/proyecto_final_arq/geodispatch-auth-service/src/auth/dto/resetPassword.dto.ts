import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';
export class ResetPasswordDto {
  @ApiProperty({
    description: 'User ID',
    required: true,
    example: '0213b1f4-0feb-495c-a4d0-2bdd9228307a',
  })
  @IsNotEmpty()
  @IsUUID()
  readonly id: string;

  @ApiProperty({
    description: 'New password',
    required: true,
    example: 'strongPassword123',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  readonly password: string;

  @ApiProperty({
    description: 'Password confirmation',
    required: true,
    example: 'strongPassword123',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  readonly passwordConfirm: string;
}
