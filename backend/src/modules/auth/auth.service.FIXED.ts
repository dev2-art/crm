import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../database/entities/user.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserRoleAssignment)
    private userRoleAssignmentRepository: Repository<UserRoleAssignment>,
    @InjectRepository(CompanyModule)
    private companyModuleRepository: Repository<CompanyModule>,
    @InjectRepository(CompanyFeature)
    private companyFeatureRepository: Repository<CompanyFeature>,
    @InjectRepository(UserModuleException)
    private userModuleExceptionRepository: Repository<UserModuleException>,
    @InjectRepository(UserFeatureException)
    private userFeatureExceptionRepository: Repository<UserFeatureException>,
    @InjectRepository(RolePermissionNew)
    private rolePermissionNewRepository: Repository<RolePermissionNew>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userRepository.update(user.id, {
      lastLoginAt: new Date(),
      loginCount: () => 'login_count + 1',
    });

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId: user.id },
      relations: ['companyRole'],
    });

    const allowedModules = await this.getAllowedModules(
      user.id,
      user.companyId,
      user.isSystemOwner,
      roleAssignment?.companyRoleId,
    );
    const allowedFeatures = await this.getAllowedFeatures(
      user.id,
      user.companyId,
      user.isSystemOwner,
      roleAssignment?.companyRoleId,
    );

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      department: user.department,
      companyId: user.companyId,
      isSystemOwner: user.isSystemOwner,
      isTenantAdmin: user.isTenantAdmin,
      companyRoleId: roleAssignment?.companyRoleId || null,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret:
        this.configService.get<string>('jwt.refreshSecret') ||
        'default-refresh-secret',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        companyId: user.companyId,
        isSystemOwner: user.isSystemOwner,
        isTenantAdmin: user.isTenantAdmin,
        isTemporaryPassword: user.isTemporaryPassword,
        companyRole: roleAssignment?.companyRole || null,
      },
      entitlements: {
        modules: allowedModules,
        features: allowedFeatures,
      },
    };
  }

  /**
   * FIXED: Get allowed modules based on role permissions
   *
   * Logic:
   * 1. If user is System Owner → Grant ALL company modules
   * 2. If user has no role assignment → Grant ZERO modules
   * 3. Get role permissions from role_permissions_new table
   * 4. Apply user-specific exceptions (overrides)
   * 5. Return final list of allowed modules
   */
  private async getAllowedModules(
    userId: number,
    companyId: number,
    isSystemOwner: boolean,
    companyRoleId?: number,
  ): Promise<string[]> {
    try {
      // Get all enabled company modules
      const companyModules = await this.companyModuleRepository.find({
        where: { companyId, enabled: true },
      });

      const companyModuleKeys = companyModules.map((cm) => cm.moduleKey);

      // SYSTEM OWNER BYPASS: Grant all company modules
      if (isSystemOwner) {
        console.log(
          `[RBAC] System Owner ${userId}: Granted ALL ${companyModuleKeys.length} modules`,
        );
        return companyModuleKeys;
      }

      // NO ROLE ASSIGNMENT: Deny all modules
      if (!companyRoleId) {
        console.warn(
          `[RBAC] User ${userId} has NO role assignment: Granted ZERO modules`,
        );
        return [];
      }

      // Get role permissions from NEW system (role_permissions_new table)
      const rolePermissions = await this.rolePermissionNewRepository.find({
        where: {
          companyRoleId,
          action: 'view', // Only check VIEW permission for module access
          allow: true,
        },
      });

      const roleModuleKeys = rolePermissions.map((rp) => rp.moduleKey);

      console.log(
        `[RBAC] User ${userId} with Role ${companyRoleId}: Base permissions = ${roleModuleKeys.length} modules`,
      );

      // Get user-specific exceptions (overrides)
      const userModuleExceptions =
        await this.userModuleExceptionRepository.find({
          where: { userId },
        });

      const userExceptionMap = new Map<string, boolean>();
      userModuleExceptions.forEach((ume) => {
        userExceptionMap.set(ume.moduleKey, ume.enabled);
      });

      // Apply role permissions + user exceptions
      const allowedModules = companyModuleKeys.filter((moduleKey) => {
        // User exception takes precedence
        if (userExceptionMap.has(moduleKey)) {
          const exceptionValue = userExceptionMap.get(moduleKey);
          console.log(
            `[RBAC] User ${userId} Module ${moduleKey}: Exception = ${exceptionValue}`,
          );
          return exceptionValue;
        }

        // Check role permission (DEFAULT TO FALSE if not in role)
        const hasRolePermission = roleModuleKeys.includes(moduleKey);
        console.log(
          `[RBAC] User ${userId} Module ${moduleKey}: Role permission = ${hasRolePermission}`,
        );
        return hasRolePermission;
      });

      console.log(
        `[RBAC] User ${userId}: Final allowed modules = ${allowedModules.length}/${companyModuleKeys.length}`,
      );

      return allowedModules;
    } catch (error) {
      console.error('[RBAC] Error in getAllowedModules:', error);
      // SAFE FALLBACK: Return empty array instead of crashing
      return [];
    }
  }

  /**
   * FIXED: Get allowed features based on role permissions
   *
   * Same logic as getAllowedModules but for features
   */
  private async getAllowedFeatures(
    userId: number,
    companyId: number,
    isSystemOwner: boolean,
    companyRoleId?: number,
  ): Promise<string[]> {
    try {
      // Get all enabled company features
      const companyFeatures = await this.companyFeatureRepository.find({
        where: { companyId, enabled: true },
      });

      const companyFeatureKeys = companyFeatures.map((cf) => cf.featureKey);

      // SYSTEM OWNER BYPASS: Grant all company features
      if (isSystemOwner) {
        return companyFeatureKeys;
      }

      // NO ROLE ASSIGNMENT: Deny all features
      if (!companyRoleId) {
        return [];
      }

      // Get role permissions from NEW system
      // Note: Features use same table structure as modules
      const rolePermissions = await this.rolePermissionNewRepository.find({
        where: {
          companyRoleId,
          action: 'view',
          allow: true,
        },
      });

      // Map module permissions to features (if feature keys match module keys)
      const roleFeatureKeys = rolePermissions.map((rp) => rp.moduleKey);

      // Get user-specific exceptions
      const userFeatureExceptions =
        await this.userFeatureExceptionRepository.find({
          where: { userId },
        });

      const userExceptionMap = new Map<string, boolean>();
      userFeatureExceptions.forEach((ufe) => {
        userExceptionMap.set(ufe.featureKey, ufe.enabled);
      });

      // Apply role permissions + user exceptions
      const allowedFeatures = companyFeatureKeys.filter((featureKey) => {
        // User exception takes precedence
        if (userExceptionMap.has(featureKey)) {
          return userExceptionMap.get(featureKey);
        }

        // Check role permission (DEFAULT TO FALSE if not in role)
        return roleFeatureKeys.includes(featureKey);
      });

      return allowedFeatures;
    } catch (error) {
      console.error('[RBAC] Error in getAllowedFeatures:', error);
      // SAFE FALLBACK: Return empty array instead of crashing
      return [];
    }
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    await this.userRepository.save(user);

    const { password: _, ...result } = user;
    return result;
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret:
          this.configService.get<string>('jwt.refreshSecret') ||
          'default-refresh-secret',
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newPayload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        department: user.department,
      };

      const accessToken = this.jwtService.sign(newPayload);

      return {
        accessToken,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['manager'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId: user.id },
      relations: ['companyRole'],
    });

    const allowedModules = await this.getAllowedModules(
      user.id,
      user.companyId,
      user.isSystemOwner,
      roleAssignment?.companyRoleId,
    );

    const allowedFeatures = await this.getAllowedFeatures(
      user.id,
      user.companyId,
      user.isSystemOwner,
      roleAssignment?.companyRoleId,
    );

    const { password: _, ...result } = user;

    return {
      ...result,
      companyRole: roleAssignment?.companyRole || null,
      entitlements: {
        modules: allowedModules,
        features: allowedFeatures,
      },
    };
  }
}
