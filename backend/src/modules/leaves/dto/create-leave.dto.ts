import {
  IsInt,
  IsEnum,
  IsDateString,
  IsString,
  IsNumber,
  Min,
  MinLength,
} from 'class-validator';
import { LeaveType } from '../../../database/entities/leave-request.entity';

export class CreateLeaveDto {
  @IsInt()
  empId: number;

  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNumber()
  @Min(1)
  days: number;

  @IsString()
  @MinLength(5)
  reason: string;
}
