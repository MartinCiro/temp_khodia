export interface CookiePayload {
  id_user: string;
  usuario: string;
  id_rol: number | string;
  rol: string | null;
  permisos: string[];
}

export interface CookieSignerPort {
  sign(payload: CookiePayload): Promise<string>;
  verify(cookieValue: string): Promise<CookiePayload | null>;
}