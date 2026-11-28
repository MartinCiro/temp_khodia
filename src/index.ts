import { Logger } from '@nestjs/common';
import createApp from './app';
import config from '@/config';

async function bootstrap() {
  try {
    // 1. Esperamos a que la función createApp() se ejecute y nos devuelva la instancia
    const app = await createApp();
    
    // 2. Ahora sí, llamamos a .listen() sobre la instancia de la aplicación
    const port = config.port || 4000;
    await app.listen(port);
    
    Logger.log(`🚀 Server is running on http://localhost:${port} [${config.env}]`);
  } catch (error) {
    Logger.error('❌ Failed to start the application', error);
    process.exit(1);
  }
}

// Ejecutamos la función bootstrap
bootstrap();