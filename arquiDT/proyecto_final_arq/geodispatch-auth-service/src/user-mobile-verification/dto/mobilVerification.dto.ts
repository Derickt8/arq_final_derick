import {
    IsDateString,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Length,
    IsIn,
    IsUrl,
} from 'class-validator';

import { ApiProperty, PartialType } from '@nestjs/swagger';

export class MobileVerificationDto {
    @ApiProperty({
        description: 'User identification number',
        required: true,
        example: '1723456789',
    })
    @IsNotEmpty()
    @IsString()
    @Length(5, 13)
    readonly identification: string;
}

export class UpdateMobileVerificationDto extends PartialType(
    MobileVerificationDto,
) {
    @ApiProperty({
        description: 'Verification status',
        required: false,
        example: 'UNDER_REVIEW',
        enum: ['UNDER_REVIEW', 'APPROVED', 'REJECTED'],
    })
    @IsOptional()
    @IsString()
    @IsIn(['UNDER_REVIEW', 'APPROVED', 'REJECTED'])
    readonly status?: string;

    @ApiProperty({
        description: 'Rejection reason',
        required: false,
        example: 'The uploaded document is not readable',
    })
    @IsOptional()
    @IsString()
    readonly rejectionReason?: string;

    @ApiProperty({
        description: 'Reviewer user ID',
        required: false,
        example: '8aab9a9e-4a70-45df-bb6f-d7b78cda0b77',
    })
    @IsOptional()
    @IsUUID()
    readonly reviewedBy?: string;

    @ApiProperty({
        description: 'Review date',
        required: false,
        example: '2026-05-27T15:00:00.000Z',
    })
    @IsOptional()
    @IsDateString()
    readonly reviewedAt?: Date;
}

export class ApproveMobileVerificationDto {
    @ApiProperty({
        description: 'Reviewer user ID',
        required: true,
        example: '8aab9a9e-4a70-45df-bb6f-d7b78cda0b77',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly reviewedBy: string;
}

export class RejectMobileVerificationDto {
    @ApiProperty({
        description: 'Reviewer user ID',
        required: true,
        example: '8aab9a9e-4a70-45df-bb6f-d7b78cda0b77',
    })
    @IsNotEmpty()
    @IsUUID()
    readonly reviewedBy: string;

    @ApiProperty({
        description: 'Reason for rejection',
        required: true,
        example: 'The uploaded identification document is invalid',
    })
    @IsNotEmpty()
    @IsString()
    @Length(5, 500)
    readonly rejectionReason: string;
}