import { Module } from '@nestjs/common';
import { AuthController } from './authController';
import { AuthPort } from './auth-port.token';

import { AuthGuard } from '@core/auth/guards/auth.guard';
import AuthService from '@core/auth/authService';

import { CookieSignerService } from '@infrastructure/security/cookie-signer.service';
import { SessionRepository } from '@infrastructure/redis/session.repository';

import AuthAdapter from '@interfaces/db/authAdapter';
import { SessionRefreshInterceptor } from '@interfaces/auth/interceptors/session-refresh.interceptor';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: AuthPort, useClass: AuthAdapter },
    { provide: 'CookieSignerPort', useClass: CookieSignerService },
    { provide: 'SessionRepositoryPort', useClass: SessionRepository }, 
    AuthGuard,
    SessionRefreshInterceptor, 
  ],
  exports: [
    AuthService,
    AuthGuard,
    'CookieSignerPort',
    'SessionRepositoryPort', 
  ],
})
export class AuthModule {}