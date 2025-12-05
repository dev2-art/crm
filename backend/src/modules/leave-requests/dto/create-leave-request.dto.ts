import { IsNumber, IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateLeaveRequestDto {
  @IsNumber()
  employeeId: number;

  @IsNumber()
  leaveTypeId: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsString()
  reason: string;

  @IsString()
  @IsOptional()
  documentUrl?: string;
}
