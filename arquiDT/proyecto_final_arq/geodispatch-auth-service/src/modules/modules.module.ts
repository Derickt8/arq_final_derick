import { Module } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { ModulesController } from './modules.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModuleSchema } from '../common/schemas/modules.schema';
import { ApplicationsSchema } from '../common/schemas/applications.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([ModuleSchema, ApplicationsSchema])],
  controllers: [ModulesController],
  providers: [ModulesService],
  exports: [ModulesService],
})
export class ModulesModule {}
