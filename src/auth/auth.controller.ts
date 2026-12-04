import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { LoginDto } from './dtos/login.dto.js';
import { envs } from '../config/envs.js';
import { SessionGuard, type SessionRequest } from './session.guard.js';
import { SessionService, sessionCookie, sessionDuration } from './session.service.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
} as const;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessions: SessionService,
  ) {}

  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(loginDto);
    if (envs.auth.sessionSecret) {
      response.cookie(sessionCookie, this.sessions.create(result.user.id), {
        ...cookieOptions,
        maxAge: sessionDuration,
      });
    }
    return result;
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(sessionCookie, cookieOptions);
  }

  @Get('session')
  @UseGuards(SessionGuard)
  @Header('Cache-Control', 'private, no-store')
  session(@Req() request: SessionRequest) {
    if (!request.sessionUser) {
      throw new UnauthorizedException('Inicia sesi�n para continuar');
    }
    return request.sessionUser;
  }
}
