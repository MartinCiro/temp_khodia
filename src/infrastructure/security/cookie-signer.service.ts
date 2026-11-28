import { Injectable } from '@nestjs/common';
import * as Iron from '@hapi/iron';
import { CookieSignerPort, CookiePayload } from '@core/auth/ports/cookie-signer.port';
import config from '@/config';

@Injectable()
export class CookieSignerService implements CookieSignerPort {
  private readonly secret: string;

  constructor() {
    // Recuperado directamente del módulo de configuración centralizado
    this.secret = config.COOKIE_SECRET;
  }

  async sign(payload: CookiePayload): Promise<string> {
    return await Iron.seal(payload, this.secret, Iron.defaults);
  }

  async verify(cookieValue: string): Promise<CookiePayload | null> {
    try {
      return await Iron.unseal(cookieValue, this.secret, Iron.defaults);
    } catch (error) {
      return null; // Cookie manipulada, expirada o inválida
    }
  }
}