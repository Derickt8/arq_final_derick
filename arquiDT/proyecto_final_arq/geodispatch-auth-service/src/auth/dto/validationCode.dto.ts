import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ValidationCodeDto {
  @ApiProperty({
    description: 'Validation Code',
    required: true,
    example: 'af4398af-2e90-43bf-8415-969ea9866086',
  })
  @IsNotEmpty()
  @IsString()
  readonly codeTemp: string;
}
