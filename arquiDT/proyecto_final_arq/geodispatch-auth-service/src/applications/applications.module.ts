import { Module } from '@nestjs/common';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationsSchema } from '../common/schemas/applications.schema';
import { CompanySchema } from '../common/schemas/company.schema';
import {LegalContentSchema} from "../common/schemas/legalContent.schema";

@Module({
  controllers: [ApplicationsController],
  providers: [ApplicationsService],
  imports: [TypeOrmModule.forFeature([ApplicationsSchema, CompanySchema, LegalContentSchema])],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
