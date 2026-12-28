import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';

/** Deja pasar solo pedidos con `Authorization: Bearer <token>` de un admin. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const [tipo, token] = (request.headers.authorization ?? '').split(' ');

    if (
      tipo !== 'Bearer' ||
      !token ||
      !(await this.authService.isAdmin(token))
    ) {
      throw new UnauthorizedException('Iniciá sesión para continuar.');
    }
    return true;
  }
}
