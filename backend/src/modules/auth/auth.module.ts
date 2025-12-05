import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../../database/entities/user.entity';
import { Company } from '../../database/entities/company.entity';
import { UserRoleAssignment } from '../../database/entities/user-role-assignment.entity';
import { CompanyModule } from '../../database/entities/company-module.entity';
import { CompanyFeature } from '../../database/entities/company-feature.entity';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { RoleFeaturePermission } from '../../database/entities/role-feature-permission.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { Module as ModuleEntity } from '../../database/entities/module.entity';
import { Feature } from '../../database/entities/feature.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Company,
      UserRoleAssignment,
      CompanyModule,
      CompanyFeature,
      UserModuleException,
      UserFeatureException,
      RoleFeaturePermission,
      RolePermissionNew,
      ModuleEntity,
      Feature,
    ]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return {
          secret:
            configService.get<string>('jwt.secret') || 'default-secret-key',
          signOptions: {
            expiresIn: '1h',
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  exports: [AuthService],
})
export class AuthModule {}
