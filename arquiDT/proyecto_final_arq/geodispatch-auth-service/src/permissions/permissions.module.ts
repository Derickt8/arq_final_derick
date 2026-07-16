import { Module } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionsSchema } from '../common/schemas/permissions.schema';
import { RolesSchema } from '../common/schemas/roles.schema';
import { UserRolesSchema } from '../common/schemas/usersRoles.schema';
import { MenusSchema } from '../common/schemas/menus.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PermissionsSchema,
      RolesSchema,
      UserRolesSchema,
      MenusSchema,
    ]),
  ],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class PermissionsModule {}
