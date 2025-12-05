import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { User } from '../../database/entities/user.entity';
import { UpdateUserExceptionsDto } from './dto/update-user-exceptions.dto';

@Injectable()
export class UserExceptionsService {
  constructor(
    @InjectRepository(UserModuleException)
    private readonly userModuleExceptionRepository: Repository<UserModuleException>,
    @InjectRepository(UserFeatureException)
    private readonly userFeatureExceptionRepository: Repository<UserFeatureException>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getUserExceptions(userId: number, requestingUserCompanyId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    if (user.companyId !== requestingUserCompanyId) {
      throw new ForbiddenException(
        'You can only access exceptions for users in your own company',
      );
    }

    const moduleExceptions = await this.userModuleExceptionRepository.find({
      where: { userId },
    });

    const featureExceptions = await this.userFeatureExceptionRepository.find({
      where: { userId },
    });

    return {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      moduleExceptions: moduleExceptions.map((ex) => ({
        moduleKey: ex.moduleKey,
        enabled: ex.enabled,
      })),
      featureExceptions: featureExceptions.map((ex) => ({
        featureKey: ex.featureKey,
        enabled: ex.enabled,
      })),
    };
  }

  async updateUserExceptions(
    userId: number,
    requestingUserCompanyId: number,
    updateDto: UpdateUserExceptionsDto,
    actorUserId: number,
  ) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    if (user.companyId !== requestingUserCompanyId) {
      throw new ForbiddenException(
        'You can only modify exceptions for users in your own company',
      );
    }

    await this.userModuleExceptionRepository.delete({ userId });
    await this.userFeatureExceptionRepository.delete({ userId });

    if (updateDto.moduleKeys && updateDto.moduleKeys.length > 0) {
      const newModuleExceptions = updateDto.moduleKeys.map((moduleKey) =>
        this.userModuleExceptionRepository.create({
          userId,
          moduleKey,
          enabled: true,
        }),
      );
      await this.userModuleExceptionRepository.save(newModuleExceptions);
    }

    if (updateDto.featureKeys && updateDto.featureKeys.length > 0) {
      const newFeatureExceptions = updateDto.featureKeys.map((featureKey) =>
        this.userFeatureExceptionRepository.create({
          userId,
          featureKey,
          enabled: true,
        }),
      );
      await this.userFeatureExceptionRepository.save(newFeatureExceptions);
    }

    return {
      success: true,
      message: `Exceptions updated successfully for user: ${user.name}`,
    };
  }
}
