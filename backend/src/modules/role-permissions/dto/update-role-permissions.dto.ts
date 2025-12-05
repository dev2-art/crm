import {
  IsObject,
  IsString,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class ModulePermissionDto {
  @IsBoolean()
  view: boolean;

  @IsBoolean()
  create: boolean;

  @IsBoolean()
  edit: boolean;

  @IsBoolean()
  delete: boolean;
}

class ModulesDto {
  @ValidateNested()
  @Type(() => ModulePermissionDto)
  leads: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  quotes: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  vendors: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  activities: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  team: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  marketing: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  hr: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  operations: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  customer: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  finance: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  analytics: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  documents: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  communication: ModulePermissionDto;

  @ValidateNested()
  @Type(() => ModulePermissionDto)
  system: ModulePermissionDto;
}

class DashboardDto {
  @IsArray()
  @IsString({ each: true })
  kpis: string[];

  @IsBoolean()
  smartActivities: boolean;

  @IsBoolean()
  aiInsights: boolean;

  @IsArray()
  @IsString({ each: true })
  charts: string[];
}

export class UpdateRolePermissionsDto {
  @ValidateNested()
  @Type(() => ModulesDto)
  modules: ModulesDto;

  @ValidateNested()
  @Type(() => DashboardDto)
  dashboard: DashboardDto;
}
