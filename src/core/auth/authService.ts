import { Injectable, Inject } from '@nestjs/common';
import { Usuario } from './entities/Usuario';
import AuthPort from './authPort';
import { ResponseBody } from '@interfaces/api/models/ResponseBody';
import { CookieSignerPort, CookiePayload } from './ports/cookie-signer.port';
import { SessionRepositoryPort } from './ports/session-repository.port';
import config from '@/config';

@Injectable()
export default class AuthService {
  constructor(
    @Inject('AuthPort') private authPort: AuthPort,
    @Inject('CookieSignerPort') private cookieSigner: CookieSignerPort,
    @Inject('SessionRepositoryPort') private sessionRepo: SessionRepositoryPort, 
  ) {}

  async loginUser({ email, password }: { email: string; password: string }): Promise<ResponseBody<any>> {
    try {
      const usuarioRetrieved = await this.authPort.retrieveUser({ email });
      if (!usuarioRetrieved) {
        throw { ok: false, status_cod: 401, data: 'Usuario o contraseña inválida' };
      }

      const isPasswordValid = new Usuario(usuarioRetrieved.id_user, usuarioRetrieved.password).comparePassword(password);
      if (!isPasswordValid) {
        throw { ok: false, status_cod: 401, data: 'Usuario o contraseña inválida' };
      }

      // 1. ✅ NUEVO: Crear sesión en Redis (mismo patrón que tu Go)
      const sessionTTL = config.sessionTTL || 3600; // segundos
      const sessionData = {
        user_id: usuarioRetrieved.id_user,
        username: usuarioRetrieved.usuario,
        role: usuarioRetrieved.rol || '',
        role_id: usuarioRetrieved.id_rol,
        created_at: new Date().toISOString(),
        last_access: new Date().toISOString(),
      };
      await this.sessionRepo.createSession(usuarioRetrieved.id_user, sessionData, sessionTTL);

      // 2. Firmar la cookie
      const payload: CookiePayload = {
        id_user: usuarioRetrieved.id_user,
        usuario: usuarioRetrieved.usuario,
        id_rol: usuarioRetrieved.id_rol,
        rol: usuarioRetrieved.rol,
        permisos: usuarioRetrieved.permisos || [],
      };
      const signedCookie = await this.cookieSigner.sign(payload);

      return {
        ok: true,
        statusCode: 200,
        result: {
          message: 'Inicio de sesión exitoso',
          usuario: {
            email: usuarioRetrieved.id_user,
            nombre: usuarioRetrieved.usuario,
            rol: usuarioRetrieved.rol,
          },
          signedCookie,
          expiresIn: sessionTTL,
        },
      };
    } catch (error: any) {
      if (error.ok === false) throw error;
      throw { ok: false, status_cod: 500, data: 'Error interno del servidor' };
    }
  }

  // ✅ NUEVO: Logout con invalidación de sesión en Redis
  async logoutUser(userId: string): Promise<void> {
    await this.sessionRepo.deleteSession(userId);
  }
}