import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { Request } from 'express';
import { IEnvironment } from '../../common/interfaces/environment.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { I18nService } from 'nestjs-i18n';
import { ProvidersHttp } from '../../../providers/providers.http';

@Injectable()
export class RolesAuthGuards implements CanActivate {
  // setupApiAuth =
  //   this.configService.get<IEnvironment>('environments')?.webServices.apiAuth;
  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly i18n: I18nService,
    private readonly providersHttp: ProvidersHttp,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    console.log('entro2');
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException();
    }
    // const infoUser: any = await this.providersHttp.post(
    //   this.setupApiAuth.url,
    //   {
    //     accessToken: token
    //   }
    // )
    // const requiredModule = context
    //   .getClass()
    //   .name.replace(/Controller$/, '')
    //   .toLowerCase();
    // const hasPermission = infoUser?.user?.permissions.some(
    //   (permission: any) => permission.module === requiredModule,
    // );

    // if (!hasPermission)
    //   throw new NotFoundException(
    //     this.i18n.translate('translate.permission_not_found'),
    //   );
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
