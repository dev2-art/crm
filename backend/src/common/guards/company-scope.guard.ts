import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company, CompanyStatus } from '../../database/entities/company.entity';

/**
 * CompanyScopeGuard - Second layer of authorization
 *
 * Extracts companyId from JWT and sets it in request context.
 * Ensures user can only access data from their own company.
 * Also checks that the company is active.
 */
@Injectable()
export class CompanyScopeGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const url = request.url;
    console.log('[COMPANY-SCOPE-GUARD] Checking:', url);

    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      console.log('[COMPANY-SCOPE-GUARD] Public route, allowing');
      return true;
    }

    const user = request.user;
    console.log(
      '[COMPANY-SCOPE-GUARD] User:',
      user?.id,
      'isSystemOwner:',
      user?.isSystemOwner,
      'companyId:',
      user?.companyId,
    );

    if (!user) {
      console.log('[COMPANY-SCOPE-GUARD] No user, blocking');
      return false;
    }

    if (user.isSystemOwner === true) {
      console.log('[COMPANY-SCOPE-GUARD] System Owner, allowing');
      return true;
    }

    if (!user.companyId) {
      throw new ForbiddenException('User does not belong to any company');
    }

    const company = await this.companyRepository.findOne({
      where: { id: user.companyId },
    });

    if (!company || company.status !== CompanyStatus.ACTIVE) {
      throw new UnauthorizedException(
        'Your company has been deactivated by the system owner',
      );
    }

    request.companyId = user.companyId;

    return true;
  }
}
