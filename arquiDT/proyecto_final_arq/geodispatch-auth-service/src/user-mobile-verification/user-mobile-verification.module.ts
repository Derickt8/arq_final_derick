import { Module } from '@nestjs/common';
import { MobileVerificationController} from "./user-mobile-verification.controller";
import { UserMobileVerificationService } from './user-mobile-verification.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import {UsersSchema} from "../common/schemas/users.schema";
import {UserMobileVerificationSchema} from "../common/schemas/usersMobilVerification.schema";
import {GoogleDriveService} from "../google-drive/google-drive.service";

@Module({
  controllers: [MobileVerificationController],
  providers: [UserMobileVerificationService, GoogleDriveService],
    imports: [
        TypeOrmModule.forFeature([
            UserMobileVerificationSchema,
            UsersSchema,
        ]),
    ],
})
export class UserMobileVerificationModule {}
