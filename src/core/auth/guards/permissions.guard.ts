import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Obtener los permisos requeridos por el decorador @Permissions()
    const requiredPermissions = this.reflector.get<string[]>('permissions', context.getHandler()) || [];
    
    // Si no se requieren permisos específicos, permitir el acceso
    if (!requiredPermissions.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    
    // 2. Leer la información inyectada por el AuthGuard (basado en la cookie desencriptada)
    const user = request.user as any;
    const userPermissions = user?.userInfo?.permisos || [];

    // 3. Verificar si el usuario tiene AL MENOS UNO de los permisos requeridos
    // (Si necesitas que tenga TODOS, cambia .some() por .every())
    const hasPermission = requiredPermissions.some((permission) => 
      userPermissions.includes(permission)
    );

    if (!hasPermission) {
      throw new ForbiddenException('No tienes los permisos necesarios para acceder a este recurso');
    }

    return true;
  }
}