import { Module } from '@nestjs/common';
import { UserRolesService } from './userRoles.service';
import { UsersRolesController } from './userRoles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanySchema } from '../common/schemas/company.schema';
import { UserRolesSchema } from '../common/schemas/usersRoles.schema';
import { UsersSchema } from '../common/schemas/users.schema';
import { RolesSchema } from '../common/schemas/roles.schema';
import { ApplicationsSchema } from '../common/schemas/applications.schema';
import { ProvidersHttp } from '../../providers/providers.http';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [UsersRolesController],
  providers: [UserRolesService, ProvidersHttp, JwtService],
  imports: [
    TypeOrmModule.forFeature([
      UserRolesSchema,
      CompanySchema,
      UsersSchema,
      RolesSchema,
      ApplicationsSchema,
    ]),
  ],
  exports: [UserRolesService],
})
export class UserRolesModule {}
