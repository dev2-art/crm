import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EntitlementsService } from '../../modules/entitlements/entitlements.service';
import { MODULE_ACCESS_KEY } from '../decorators/module-access.decorator';

/**
 * ModuleAccessGuard - Third layer of authorization
 *
 * Checks if company has access to the required module.
 * Uses @ModuleAccess('module_key') decorator on controller/method.
 */
@Injectable()
export class ModuleAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private entitlementsService: EntitlementsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const moduleKey = this.reflector.getAllAndOverride<string>(
      MODULE_ACCESS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!moduleKey) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user.isSystemOwner === true) {
      return true;
    }

    const companyId = request.companyId || user.companyId;

    if (!companyId) {
      throw new ForbiddenException('Company context not found');
    }

    const hasAccess = await this.entitlementsService.hasModuleAccess(
      companyId,
      moduleKey,
    );

    if (!hasAccess) {
      throw new ForbiddenException(
        `Module '${moduleKey}' is not enabled for your company`,
      );
    }

    return true;
  }
}
