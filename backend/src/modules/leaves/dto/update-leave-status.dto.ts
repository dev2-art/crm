import { IsEnum, IsOptional, IsString } from 'class-validator';
import { LeaveStatus } from '../../../database/entities/leave-request.entity';

export class UpdateLeaveStatusDto {
  @IsEnum(LeaveStatus)
  status: LeaveStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}
