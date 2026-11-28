import { Controller, Post, Body, HttpCode, HttpStatus, Res, UsePipes, ValidationPipe, UseGuards, UseInterceptors, Req } from '@nestjs/common';
import { Response, Request } from 'express';
import AuthService from '@core/auth/authService';
import { ResponseBody } from '../models/ResponseBody';
import { AuthDto } from './dtos/auth.dto';
import { AuthGuard } from '@core/auth/guards/auth.guard';
import { SessionRefreshInterceptor } from '../../auth/interceptors/session-refresh.interceptor';
import config from '@/config';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async login(
    @Body() authDto: AuthDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ResponseBody<any>> {
    try {
      const response = await this.authService.loginUser({
        email: authDto.email,
        password: authDto.enpass,
      });

      if (response.ok && response.result?.signedCookie) {
        const sessionTTL = config.sessionTTL || 3600;
        res.cookie('tk', response.result.signedCookie, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'Production',
          sameSite: 'strict',
          maxAge: sessionTTL * 1000,
          path: '/',
        });
        delete response.result.signedCookie;
      }

      return new ResponseBody(response.ok, response.statusCode, response.result);
    } catch (error: any) {
      const statusCode = error.status_cod || HttpStatus.INTERNAL_SERVER_ERROR;
      const data = error.data || 'Error interno del servidor';
      const { HttpException } = require('@nestjs/common');
      throw new HttpException(new ResponseBody(false, statusCode, data), statusCode);
    }
  }

  // ✅ NUEVO: Logout con invalidación de sesión en Redis
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<ResponseBody<string>> {
    const user = (req as any).user;
    if (user?.userInfo?.id_user) {
      await this.authService.logoutUser(user.userInfo.id_user);
    }
    res.clearCookie('tk', { path: '/' });
    return new ResponseBody(true, HttpStatus.OK, 'Sesión cerrada correctamente');
  }

  // ✅ NUEVO: Perfil con refresco automático de sesión
  @UseGuards(AuthGuard)
  @UseInterceptors(SessionRefreshInterceptor)
  @Post('profile')
  @HttpCode(HttpStatus.OK)
  async getProfile(@Req() req: Request): Promise<ResponseBody<any>> {
    const user = (req as any).user;
    return new ResponseBody(true, HttpStatus.OK, user.userInfo);
  }
}