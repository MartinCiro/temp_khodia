export interface SessionData {
  user_id: string;
  username: string;
  role: string;
  role_id: number | string;
  created_at: string;
  last_access: string;
}

export interface SessionRepositoryPort {
  /** Crea una sesión en Redis con TTL */
  createSession(userId: string, data: SessionData, ttlSeconds: number): Promise<void>;
  
  /** Verifica si la sesión existe y está activa */
  sessionExists(userId: string): Promise<boolean>;
  
  /** Obtiene el TTL restante de la sesión (en segundos) */
  getSessionTTL(userId: string): Promise<number>;
  
  /** Refresca el TTL de la sesión (sliding expiration) */
  refreshSessionTTL(userId: string, ttlSeconds: number): Promise<void>;
  
  /** Elimina la sesión (logout) */
  deleteSession(userId: string): Promise<void>;
}