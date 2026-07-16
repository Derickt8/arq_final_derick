import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginFirebaseMobileDto {
    @ApiProperty({
        example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6...',
        description: 'Firebase ID Token generated from mobile app',
    })
    @IsString()
    @IsNotEmpty()
    firebaseIdToken: string;

    @ApiProperty({
        example: 'geodispatch-mobile',
        description: 'Application alias',
    })
    @IsString()
    @IsNotEmpty()
    applicationAlias: string;
}