import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserExceptionsController } from './user-exceptions.controller';
import { UserExceptionsService } from './user-exceptions.service';
import { UserModuleException } from '../../database/entities/user-module-exception.entity';
import { UserFeatureException } from '../../database/entities/user-feature-exception.entity';
import { User } from '../../database/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserModuleException, UserFeatureException, User]),
  ],
  controllers: [UserExceptionsController],
  providers: [UserExceptionsService],
  exports: [UserExceptionsService],
})
export class UserExceptionsModule {}
