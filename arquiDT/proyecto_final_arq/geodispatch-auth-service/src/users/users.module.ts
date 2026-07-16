import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersSchema } from '../common/schemas/users.schema';
import { CompanySchema } from '../common/schemas/company.schema';
import {GoogleDriveService} from "../google-drive/google-drive.service";
import {RolesSchema} from "../common/schemas/roles.schema";

@Module({
  controllers: [UsersController],
  providers: [UsersService, GoogleDriveService],
  imports: [TypeOrmModule.forFeature([UsersSchema, CompanySchema, RolesSchema])],
  exports: [UsersService],
})
export class UsersModule {}
