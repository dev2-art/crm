import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EntitlementsService } from '../../modules/entitlements/entitlements.service';
import { FEATURE_ACCESS_KEY } from '../decorators/feature-access.decorator';

/**
 * FeatureAccessGuard - Fourth layer of authorization
 *
 * Checks if company has access to the required feature.
 * Uses @FeatureAccess('feature_key') decorator on controller/method.
 */
@Injectable()
export class FeatureAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private entitlementsService: EntitlementsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const featureKey = this.reflector.getAllAndOverride<string>(
      FEATURE_ACCESS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!featureKey) {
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

    const hasAccess = await this.entitlementsService.hasFeatureAccess(
      companyId,
      featureKey,
    );

    if (!hasAccess) {
      throw new ForbiddenException(
        `Feature '${featureKey}' is not enabled for your company`,
      );
    }

    return true;
  }
}
