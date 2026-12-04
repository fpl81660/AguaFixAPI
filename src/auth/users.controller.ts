import { Controller, ForbiddenException, Get, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SessionGuard, type SessionRequest } from './session.guard.js';

@Controller('users')
@UseGuards(SessionGuard)
export class UsersController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  findAll(@Req() request: SessionRequest) {
    if (!request.sessionUser?.isMunicipal) {
      throw new ForbiddenException('Se requiere acceso municipal');
    }
    return this.authService.findAll();
  }
}
