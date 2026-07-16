import { Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesSchema } from '../common/schemas/roles.schema';
import { ApplicationsSchema } from '../common/schemas/applications.schema';

@Module({
  controllers: [RolesController],
  providers: [RolesService],
  imports: [TypeOrmModule.forFeature([RolesSchema, ApplicationsSchema])],
  exports: [RolesService],
})
export class RolesModule {}
