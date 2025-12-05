import { IsString, IsEnum, IsOptional } from 'class-validator';
import { LeaveStatus } from '../../../database/entities/leave-request.entity';

export class UpdateLeaveRequestDto {
  @IsEnum(LeaveStatus)
  @IsOptional()
  status?: LeaveStatus;

  @IsString()
  @IsOptional()
  rejectionReason?: string;
}
