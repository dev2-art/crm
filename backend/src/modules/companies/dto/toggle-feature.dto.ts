import { IsString, IsBoolean } from 'class-validator';

export class ToggleFeatureDto {
  @IsString()
  featureKey: string;

  @IsBoolean()
  enabled: boolean;
}
