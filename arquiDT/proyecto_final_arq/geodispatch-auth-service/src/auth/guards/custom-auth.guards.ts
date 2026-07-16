import {
    CanActivate,
    ExecutionContext,
    Injectable,
    Logger,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { I18nService } from 'nestjs-i18n';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

import { IS_PUBLIC_KEY } from '../strategies/public-strategy';
import { IEnvironment } from '../../common/interfaces/environment.interface';

@Injectable()
export class CustomAuthGuards implements CanActivate {
    private readonly logger = new Logger(CustomAuthGuards.name);

    constructor(
        private readonly jwtService: JwtService,
        private readonly reflector: Reflector,
        private readonly configService: ConfigService,
        private readonly i18n: I18nService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            IS_PUBLIC_KEY,
            [
                context.getHandler(),
                context.getClass(),
            ],
        );

        if (isPublic) {
            return true;
        }

        const request = context.switchToHttp().getRequest<Request>();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            throw new UnauthorizedException(
                this.i18n.translate('translate.invalid_token'),
            );
        }

        try {
            request['user'] = await this.jwtService.verifyAsync(token, {
                secret:
                this.configService.get<IEnvironment>('environments')?.jwt
                    .secret,
            });

            return true;
        } catch (error) {
            this.logger.warn(`canActivate ${error}`);

            if (error instanceof TokenExpiredError) {
                throw new UnauthorizedException(
                    this.i18n.translate('translate.token_expired'),
                );
            }

            if (error instanceof JsonWebTokenError) {
                throw new UnauthorizedException(
                    this.i18n.translate('translate.invalid_token'),
                );
            }

            throw new UnauthorizedException(
                this.i18n.translate('translate.invalid_token'),
            );
        }
    }

    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}