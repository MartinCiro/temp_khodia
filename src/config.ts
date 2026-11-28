import { config as dotenvConfig } from 'dotenv';

dotenvConfig();

export default {
  env: process.env.NODE_ENV || 'Dev',
  port: parseInt(process.env.PORT || '3000', 10),
  JWT_SECRETO: process.env.JWT_SECRETO || 'dev-jwt-secret-key',
  SALT: process.env.SALT || '10',
  sessionTTL: parseInt(process.env.SESSION_TTL || '3600', 10), 
  refreshThreshold: parseInt(process.env.REFRESH_THRESHOLD || '300', 10), 
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',

  // DBConn
  UserDB: process.env.UserDB,
  PasswordBD: process.env.PasswordDB,
  ServerDB: process.env.ServerDB,
  Database: process.env.Database,
  PortDB: process.env.PortDB,

  // Auth
  JWT_TIEMPO_EXPIRA: process.env.JWT_TIEMPO_EXPIRA || 3600 || "1h",
  
  // SECRETO PARA FIRMAR COOKIES (Mínimo 32 caracteres para @hapi/iron)
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'clave-secreta-para-cookies-minimo-32-caracteres!!!',

  // Función para resolver CORS de forma segura
  getCorsOrigin: (): string[] | RegExp[] => {
    if (process.env.NODE_ENV === 'Dev') {
      // En Dev, permitimos los puertos locales comunes. 
      // NO se puede usar '*' con credentials: true, el navegador lo bloquea.
      return [
        /^http:\/\/localhost:\d+$/, // Permite cualquier puerto localhost (3000, 5173, 4200, etc.)
        /^http:\/\/127\.0\.0\.1:\d+$/
      ];
    }
    
    // En Producción, usa variables de entorno estrictas
    const origins = process.env.CORS_ORIGINS || '';
    return origins ? origins.split(',').map(o => o.trim()) : [];
  }
};