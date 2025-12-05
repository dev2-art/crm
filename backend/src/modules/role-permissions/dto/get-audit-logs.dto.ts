import { IsOptional, IsString, IsInt, Min } from 'class-validator';

export class GetAuditLogsDto {
  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 20;
}
