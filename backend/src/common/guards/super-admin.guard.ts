import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * SuperAdminGuard - First layer of authorization
 *
 * If user is System Owner (is_system_owner = true), allow all access.
 * Otherwise, continue to next guard in chain.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    if (user.isSystemOwner === true) {
      return true;
    }

    return true;
  }
}
