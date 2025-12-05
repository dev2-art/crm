import { PartialType } from '@nestjs/mapped-types';
import { CreateActivityDto } from './create-activity.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { ActivityStatus } from '../../../database/entities/activity.entity';

export class UpdateActivityDto extends PartialType(CreateActivityDto) {
  @IsEnum(ActivityStatus)
  @IsOptional()
  status?: ActivityStatus;
}
