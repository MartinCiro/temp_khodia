import { Module } from '@nestjs/common';
import { UsuarioModule } from '@interfaces/api/usuarios/usuario.module';
import { AuthModule } from '@interfaces/api/auth/auth.module';
import { RedisModule } from '@infrastructure/redis/redis.module';
import { AppController } from './app.controller';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'path';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: path.join(__dirname, '..', 'public'),
      serveRoot: '/api-docs'
    }),
    RedisModule,
    UsuarioModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
