import { IsArray, IsString } from 'class-validator';

export class UpdateRoleFeaturePermissionsDto {
  @IsArray()
  @IsString({ each: true })
  selectedFeatureKeys: string[];
}
