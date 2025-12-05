import { IsString, IsEnum } from 'class-validator';

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  EXECUTIVE = 'executive',
  SELLER = 'seller',
  TELECALLER = 'telecaller',
}

export class GetRolePermissionsDto {
  @IsString()
  @IsEnum(UserRole)
  role: string;
}
