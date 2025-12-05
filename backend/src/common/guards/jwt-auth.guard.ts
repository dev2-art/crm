import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const url = request.url;
    console.log('[JWT-AUTH-GUARD] Checking:', url);

    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      console.log('[JWT-AUTH-GUARD] Public route, allowing');
      return true;
    }

    console.log('[JWT-AUTH-GUARD] Protected route, checking JWT');
    return super.canActivate(context);
  }
}
