import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { SessionRepositoryPort } from '@core/auth/ports/session-repository.port';
import { CookieSignerPort, CookiePayload } from '@core/auth/ports/cookie-signer.port';
import { Response } from 'express';
import config from '@/config';

@Injectable()
export class SessionRefreshInterceptor implements NestInterceptor {
  constructor(
    @Inject('SessionRepositoryPort') private readonly sessionRepo: SessionRepositoryPort,
    @Inject('CookieSignerPort') private readonly cookieSigner: CookieSignerPort,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap(async () => {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse<Response>();
        const user = request.user;

        if (!user?.userInfo || !user?.session) return;

        const sessionTTL = config.sessionTTL || 3600;
        const refreshThreshold = config.refreshThreshold || 300; // 5 minutos
        const currentTTL = user.session.ttlSeconds;

        // Si el TTL restante es menor al threshold, refrescar
        if (currentTTL > 0 && currentTTL <= refreshThreshold) {
          // Refrescar TTL en Redis
          await this.sessionRepo.refreshSessionTTL(user.userInfo.id_user, sessionTTL);

          // Generar nueva cookie firmada
          const payload: CookiePayload = {
            id_user: user.userInfo.id_user,
            usuario: user.userInfo.usuario,
            id_rol: user.userInfo.id_rol,
            rol: user.userInfo.rol,
            permisos: user.userInfo.permisos,
          };
          const newCookie = await this.cookieSigner.sign(payload);

          // Enviar nueva cookie en la respuesta
          response.cookie('tk', newCookie, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'Production',
            sameSite: 'strict',
            maxAge: sessionTTL * 1000,
            path: '/',
          });
        }
      }),
    );
  }
}