import { IsString, IsBoolean } from 'class-validator';

export class ToggleModuleDto {
  @IsString()
  moduleKey: string;

  @IsBoolean()
  enabled: boolean;
}
