import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { CookieSignerPort } from '../ports/cookie-signer.port';
import { SessionRepositoryPort } from '../ports/session-repository.port';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject('CookieSignerPort') private readonly cookieSigner: CookieSignerPort,
    @Inject('SessionRepositoryPort') private readonly sessionRepo: SessionRepositoryPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // 1. Extraer y verificar la cookie
    const cookieValue = request.cookies?.['tk'];
    if (!cookieValue) {
      throw new UnauthorizedException('Cookie de autenticación faltante');
    }

    const payload = await this.cookieSigner.verify(cookieValue);
    if (!payload) {
      throw new UnauthorizedException('Cookie inválida, manipulada o expirada');
    }

    // 2. ✅ NUEVO: Validar que la sesión esté activa en Redis
    const sessionActive = await this.sessionRepo.sessionExists(payload.id_user);
    if (!sessionActive) {
      throw new UnauthorizedException('Sesión expirada o cerrada. Por favor, inicie sesión nuevamente.');
    }

    // 3. (Opcional) Obtener TTL para el interceptor de refresco
    const ttl = await this.sessionRepo.getSessionTTL(payload.id_user);
    
    // 4. Inyectar usuario en el request (estructura que espera PermissionsGuard)
    request.user = {
      userInfo: {
        id_user: payload.id_user,
        usuario: payload.usuario,
        id_rol: payload.id_rol,
        rol: payload.rol,
        permisos: payload.permisos || [],
      },
      session: {
        ttlSeconds: ttl, // Útil para el interceptor de refresco
      },
    };

    return true;
  }
}