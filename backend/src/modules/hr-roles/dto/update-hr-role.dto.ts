import { PartialType } from '@nestjs/mapped-types';
import { CreateHRRoleDto } from './create-hr-role.dto';

export class UpdateHRRoleDto extends PartialType(CreateHRRoleDto) {}
