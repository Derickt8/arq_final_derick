import {Module} from '@nestjs/common';
import {UserAuthProvidersController} from './user-auth-providers.controller';
import {UserAuthProvidersService} from './user-auth-providers.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import {UserAuthProviderSchema} from "../common/schemas/userAuthProvider.schema";
import {UsersSchema} from "../common/schemas/users.schema";

@Module({
    controllers: [UserAuthProvidersController],
    providers: [UserAuthProvidersService],
    imports: [
        TypeOrmModule.forFeature([
            UserAuthProviderSchema,
            UsersSchema
        ])
    ],
    exports: [UserAuthProvidersService],
})
export class UserAuthProvidersModule {
}
