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
    );
    const allowedFeatures = await this.getAllowedFeatures(
      user.id,
      user.companyId,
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
}
