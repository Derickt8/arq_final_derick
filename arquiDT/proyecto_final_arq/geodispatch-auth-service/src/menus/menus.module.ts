import { Module } from '@nestjs/common';
import { MenusService } from './menus.service';
import { MenusController } from './menus.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenusSchema } from '../common/schemas/menus.schema';
import { ModuleSchema } from '../common/schemas/modules.schema';

@Module({
  controllers: [MenusController],
  providers: [MenusService],
  imports: [TypeOrmModule.forFeature([MenusSchema, ModuleSchema])],
  exports: [MenusService],
})
export class MenusModule {}
