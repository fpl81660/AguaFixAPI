import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { envs } from '../config/envs.js';
import { SessionService, type SessionUser } from './session.service.js';

export type SessionRequest = Request & { sessionUser?: SessionUser };

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}

  canActivate(context: ExecutionContext): boolean {
    if (!envs.auth.sessionSecret) return true;

    const request = context.switchToHttp().getRequest<SessionRequest>();
    const sessionUser = this.sessions.verify(request.headers.cookie);
    if (!sessionUser) {
      throw new UnauthorizedException('Inicia sesión para continuar');
    }

    request.sessionUser = sessionUser;
    return true;
  }
}
