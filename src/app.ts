import { NestFactory } from '@nestjs/core';
import { ValidationPipe, HttpException, HttpStatus } from '@nestjs/common';
import { AppModule } from './routes'; 
import cookieParser from 'cookie-parser';
import { ResponseBody } from '@interfaces/api/models/ResponseBody';
import config from '@/config';

async function createApp() {
  const app = await NestFactory.create(AppModule);

  // 1. Configurar Cookie Parser
  app.use(cookieParser(config.COOKIE_SECRET));

  // 2. Configurar CORS dinámicamente
  app.enableCors({
    origin: config.getCorsOrigin(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // 3. ValidationPipe global con tu formato ResponseBody
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const mensajes = errors.map((err) => ({
          campo: err.property,
          mensaje: err.constraints ? Object.values(err.constraints).join(', ') : '',
        }));
        return new HttpException(
          new ResponseBody(false, HttpStatus.BAD_REQUEST, mensajes),
          HttpStatus.BAD_REQUEST,
        );
      },
    }),
  );

  return app; // <-- Devolvemos la instancia, NO la iniciamos aquí
}

export default createApp;