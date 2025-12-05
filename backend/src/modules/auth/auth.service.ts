import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  OnModuleInit,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../database/entities/user.entity';
import { Company, CompanyStatus } from '../../database/entities/company.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { RoleFeaturePermission } from '../../database/entities/role-feature-permission.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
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
    @InjectRepository(RoleFeaturePermission)
    private roleFeaturePermissionRepository: Repository<RoleFeaturePermission>,
    @InjectRepository(RolePermissionNew)
    private rolePermissionNewRepository: Repository<RolePermissionNew>,
    @InjectRepository(ModuleEntity)
    private moduleRepository: Repository<ModuleEntity>,
    @InjectRepository(Feature)
    private featureRepository: Repository<Feature>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    // Ensure a default admin exists on startup to avoid login failures in fresh environments
    try {
      await this.ensureDefaultAdminExists();
    } catch (error) {
      // Log and continue so boot doesn't crash
      this.logger.warn(
        `Failed to ensure default admin on startup: ${error?.message}`,
      );
    }
  }

  async validateUser(email: string, password: string): Promise<any> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email: normalizedEmail },
    });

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
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const normalizedEmail = (loginDto.email || '').trim().toLowerCase();
    const isDefaultAdminAttempt = loginDto.email === adminEmail;

    // Always ensure the default admin exists (and has the known password) when that email is used.
    if (isDefaultAdminAttempt) {
      await this.ensureDefaultAdminExists();
    }

    const hydratedUser = await this.validateUser(normalizedEmail, loginDto.password);

    if (!hydratedUser) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!hydratedUser.isSystemOwner && hydratedUser.companyId) {
      const company = await this.companyRepository.findOne({
        where: { id: hydratedUser.companyId },
      });

      if (!company || company.status !== CompanyStatus.ACTIVE) {
        throw new UnauthorizedException(
          'Your company has been deactivated by the system owner',
        );
      }
    }

    await this.userRepository.update(hydratedUser.id, {
      lastLoginAt: new Date(),
      loginCount: () => 'login_count + 1',
    });

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId: hydratedUser.id },
      relations: ['companyRole'],
    });

    const allowedModules = await this.getAllowedModules(
      hydratedUser.id,
      hydratedUser.companyId,
    );
    const allowedFeatures = await this.getAllowedFeatures(
      hydratedUser.id,
      hydratedUser.companyId,
    );

    const payload = {
      sub: hydratedUser.id,
      email: hydratedUser.email,
      role: hydratedUser.role,
      department: hydratedUser.department,
      companyId: hydratedUser.companyId,
      isSystemOwner: hydratedUser.isSystemOwner,
      isTenantAdmin: hydratedUser.isTenantAdmin,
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
        id: hydratedUser.id,
        name: hydratedUser.name,
        email: hydratedUser.email,
        role: hydratedUser.role,
        department: hydratedUser.department,
        companyId: hydratedUser.companyId,
        isSystemOwner: hydratedUser.isSystemOwner,
        isTenantAdmin: hydratedUser.isTenantAdmin,
        isTemporaryPassword: hydratedUser.isTemporaryPassword,
        companyRole: roleAssignment?.companyRole || null,
      },
      entitlements: {
        modules: allowedModules,
        features: allowedFeatures,
      },
    };
  }

  private async getAllowedModules(
    userId: number,
    companyId: number,
  ): Promise<string[]> {
    const companyModules = await this.companyModuleRepository.find({
      where: { companyId, enabled: true },
    });

    const companyModuleKeys = companyModules.map((cm) => cm.moduleKey);

    const userModuleExceptions = await this.userModuleExceptionRepository.find({
      where: { userId },
    });

    const userExceptionMap = new Map();
    userModuleExceptions.forEach((ume) => {
      userExceptionMap.set(ume.moduleKey, ume.enabled);
    });

    const allowedModules = companyModuleKeys.filter((moduleKey) => {
      if (userExceptionMap.has(moduleKey)) {
        return userExceptionMap.get(moduleKey);
      }
      return true;
    });

    return allowedModules;
  }

  private async getAllowedFeatures(
    userId: number,
    companyId: number,
  ): Promise<string[]> {
    const companyFeatures = await this.companyFeatureRepository.find({
      where: { companyId, enabled: true },
    });

    const companyFeatureKeys = companyFeatures.map((cf) => cf.featureKey);

    const userFeatureExceptions =
      await this.userFeatureExceptionRepository.find({
        where: { userId },
      });

    const userExceptionMap = new Map();
    userFeatureExceptions.forEach((ufe) => {
      userExceptionMap.set(ufe.featureKey, ufe.enabled);
    });

    const allowedFeatures = companyFeatureKeys.filter((featureKey) => {
      if (userExceptionMap.has(featureKey)) {
        return userExceptionMap.get(featureKey);
      }
      return true;
    });

    return allowedFeatures;
  }

  private async ensureDefaultAdminExists() {
    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com')
      .trim()
      .toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

    let company = await this.companyRepository.findOne({ where: { id: 1 } });
    if (!company) {
      company = this.companyRepository.create({
        id: 1,
        name: 'Default Company',
        slug: 'default-company',
        status: CompanyStatus.ACTIVE,
      });
      await this.companyRepository.save(company);
    } else if (company.status !== CompanyStatus.ACTIVE) {
      company.status = CompanyStatus.ACTIVE;
      await this.companyRepository.save(company);
    }

    let adminUser = await this.userRepository.findOne({
      where: { email: adminEmail },
    });

    const passwordHash = await bcrypt.hash(adminPassword, 10);

    if (!adminUser) {
      adminUser = this.userRepository.create({
        name: 'Admin User',
        email: adminEmail,
        password: passwordHash,
        companyId: company.id,
        isActive: true,
        isSystemOwner: true,
        isTenantAdmin: true,
      });
      await this.userRepository.save(adminUser);
      this.logger.log(
        `Created default admin user (${adminEmail}) with company id=${company.id}`,
      );
    } else {
      adminUser.password = passwordHash;
      adminUser.companyId = company.id;
      adminUser.isActive = true;
      adminUser.isSystemOwner = true;
      adminUser.isTenantAdmin = true;
      await this.userRepository.save(adminUser);
      this.logger.log(
        `Updated default admin user (${adminEmail}) and company id=${company.id}`,
      );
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

      if (!user.isSystemOwner && user.companyId) {
        const company = await this.companyRepository.findOne({
          where: { id: user.companyId },
        });

        if (!company || company.status !== CompanyStatus.ACTIVE) {
          throw new UnauthorizedException(
            'Your company has been deactivated by the system owner',
          );
        }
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

    const allowedModules = await this.getAllowedModules(userId, user.companyId);
    const allowedFeatures = await this.getAllowedFeatures(
      userId,
      user.companyId,
    );

    const { password: _, ...result } = user;
    return {
      ...result,
      entitlements: {
        modules: allowedModules,
        features: allowedFeatures,
      },
    };
  }

  async getEffectivePermissions(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const roleAssignment = await this.userRoleAssignmentRepository.findOne({
      where: { userId },
      relations: ['companyRole'],
    });

    if (!roleAssignment || !roleAssignment.companyRoleId) {
      return {
        modules: [],
        features: {},
      };
    }

    const companyRoleId = roleAssignment.companyRoleId;

    const roleFeaturePerms = await this.roleFeaturePermissionRepository.find({
      where: { companyRoleId, allow: true },
    });

    const companyFeatures = await this.companyFeatureRepository.find({
      where: { companyId: user.companyId, enabled: true },
    });
    const enabledFeatureKeys = new Set(companyFeatures.map((cf) => cf.featureKey));

    const selectedFeatureKeys = roleFeaturePerms
      .map((rfp) => rfp.featureKey)
      .filter((fk) => enabledFeatureKeys.has(fk));

    const features = await this.featureRepository.find({
      where: { key: In(selectedFeatureKeys) },
    });

    const featuresByModule: Record<string, string[]> = {};
    features.forEach((f) => {
      if (!featuresByModule[f.moduleKey]) {
        featuresByModule[f.moduleKey] = [];
      }
      featuresByModule[f.moduleKey].push(f.key);
    });

    const modulesWithFeatures = new Set(features.map((f) => f.moduleKey));

    const modulePermissions = await this.rolePermissionNewRepository.find({
      where: { companyRoleId, action: 'view', allow: true },
    });
    const modulesWithViewPermission = new Set(modulePermissions.map((mp) => mp.moduleKey));

    const allModules = await this.moduleRepository.find();
    const modules = allModules.map((m) => ({
      key: m.key,
      visible: modulesWithFeatures.has(m.key) || modulesWithViewPermission.has(m.key),
    }));

    return {
      modules,
      features: featuresByModule,
    };
  }
}
