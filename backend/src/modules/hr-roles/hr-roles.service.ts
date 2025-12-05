import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { HRRole } from '../../database/entities/hr-role.entity';
import { CompanyRole } from '../../database/entities/company-role.entity';
import { RolePermissionNew } from '../../database/entities/role-permission-new.entity';
import { CreateHRRoleDto } from './dto/create-hr-role.dto';
import { UpdateHRRoleDto } from './dto/update-hr-role.dto';

@Injectable()
export class HRRolesService {
  constructor(
    @InjectRepository(HRRole)
    private hrRolesRepository: Repository<HRRole>,
    @InjectRepository(CompanyRole)
    private companyRoleRepository: Repository<CompanyRole>,
    @InjectRepository(RolePermissionNew)
    private rolePermissionNewRepository: Repository<RolePermissionNew>,
    private dataSource: DataSource,
  ) {}

  /**
   * Generate a unique company role name by checking for collisions
   * and appending " (HR)" or " (HR n)" suffix if needed
   */
  private async generateUniqueCompanyRoleName(
    baseName: string,
    companyId: number,
    excludeHrRoleId?: number,
  ): Promise<string> {
    const existingWithBaseName = await this.companyRoleRepository.findOne({
      where: { companyId, name: baseName },
    });

    if (
      !existingWithBaseName ||
      existingWithBaseName.hrRoleId === excludeHrRoleId
    ) {
      return baseName;
    }

    const nameWithHR = `${baseName} (HR)`;
    const existingWithHR = await this.companyRoleRepository.findOne({
      where: { companyId, name: nameWithHR },
    });

    if (!existingWithHR || existingWithHR.hrRoleId === excludeHrRoleId) {
      return nameWithHR;
    }

    let counter = 2;
    while (counter < 100) {
      const nameWithCounter = `${baseName} (HR ${counter})`;
      const existingWithCounter = await this.companyRoleRepository.findOne({
        where: { companyId, name: nameWithCounter },
      });

      if (
        !existingWithCounter ||
        existingWithCounter.hrRoleId === excludeHrRoleId
      ) {
        return nameWithCounter;
      }

      counter++;
    }

    throw new ConflictException(
      `Unable to generate unique company role name for "${baseName}"`,
    );
  }

  async create(
    createHRRoleDto: CreateHRRoleDto,
    companyId: number,
  ): Promise<HRRole> {
    let code = createHRRoleDto.code;
    if (!code) {
      const result = await this.hrRolesRepository
        .createQueryBuilder('hr_role')
        .select(
          "COALESCE(MAX(CAST(SUBSTRING(code FROM '\\d+') AS INTEGER)), 0)",
          'maxnum',
        )
        .where('hr_role.company_id = :companyId', { companyId })
        .getRawOne();
      const nextNum = (result?.maxnum || 0) + 1;
      code = `ROL${nextNum.toString().padStart(4, '0')}`;
    }

    const existing = await this.hrRolesRepository.findOne({
      where: { code, companyId },
    });
    if (existing) {
      throw new ConflictException('HR Role code already exists');
    }

    console.log(
      `Creating new role: ${createHRRoleDto.name} (${code}) for company ${companyId}`,
    );

    return await this.dataSource.transaction(async (manager) => {
      const hrRole = this.hrRolesRepository.create({
        ...createHRRoleDto,
        code,
        companyId,
        isActive: true,
      });
      const savedHrRole = await manager.save(hrRole);

      const companyRoleName = await this.generateUniqueCompanyRoleName(
        savedHrRole.name,
        companyId,
      );

      const companyRole = this.companyRoleRepository.create({
        companyId,
        hrRoleId: savedHrRole.id,
        departmentId: savedHrRole.departmentId || null,
        name: companyRoleName,
        description: null,
        isLocked: false, // HR-derived roles are unlocked so tenant admin can edit permissions
        permissionsVersion: 1,
      });
      await manager.save(companyRole);

      console.log(
        `Created company role "${companyRoleName}" (ID: ${companyRole.id}) for HR role "${savedHrRole.name}" (ID: ${savedHrRole.id})`,
      );

      return savedHrRole;
    });
  }

  async findAll(companyId: number): Promise<HRRole[]> {
    console.log(`Finding active roles for company ${companyId}`);
    return await this.hrRolesRepository.find({
      where: { companyId, isActive: true },
      relations: ['department'],
      order: { level: 'ASC', name: 'ASC' },
    });
  }

  async findActive(companyId: number): Promise<HRRole[]> {
    return await this.hrRolesRepository.find({
      where: { companyId, isActive: true },
      relations: ['department'],
      order: { level: 'ASC', name: 'ASC' },
    });
  }

  async findOne(id: number, companyId: number): Promise<HRRole> {
    const hrRole = await this.hrRolesRepository.findOne({
      where: { id, companyId },
    });
    if (!hrRole) {
      throw new NotFoundException(`HR Role with ID ${id} not found`);
    }
    return hrRole;
  }

  async update(
    id: number,
    updateHRRoleDto: UpdateHRRoleDto,
    companyId: number,
  ): Promise<HRRole> {
    const hrRole = await this.findOne(id, companyId);

    if (updateHRRoleDto.code && updateHRRoleDto.code !== hrRole.code) {
      const existing = await this.hrRolesRepository.findOne({
        where: { code: updateHRRoleDto.code, companyId },
      });
      if (existing) {
        throw new ConflictException('HR Role code already exists');
      }
    }

    return await this.dataSource.transaction(async (manager) => {
      Object.assign(hrRole, updateHRRoleDto);
      const savedHrRole = await manager.save(hrRole);

      if (
        (updateHRRoleDto.name && updateHRRoleDto.name !== hrRole.name) ||
        (updateHRRoleDto.departmentId !== undefined &&
          updateHRRoleDto.departmentId !== hrRole.departmentId)
      ) {
        const companyRole = await this.companyRoleRepository.findOne({
          where: { hrRoleId: id },
        });

        if (companyRole) {
          if (updateHRRoleDto.name && updateHRRoleDto.name !== hrRole.name) {
            const newCompanyRoleName = await this.generateUniqueCompanyRoleName(
              savedHrRole.name,
              companyId,
              id,
            );
            companyRole.name = newCompanyRoleName;
          }

          if (
            updateHRRoleDto.departmentId !== undefined &&
            updateHRRoleDto.departmentId !== hrRole.departmentId
          ) {
            companyRole.departmentId = savedHrRole.departmentId || null;
          }

          await manager.save(companyRole);

          console.log(
            `Updated company role for HR role "${savedHrRole.name}" (ID: ${id})`,
          );
        }
      }

      return savedHrRole;
    });
  }

  async remove(id: number, companyId: number): Promise<void> {
    const hrRole = await this.findOne(id, companyId);

    await this.dataSource.transaction(async (manager) => {
      const companyRole = await this.companyRoleRepository.findOne({
        where: { hrRoleId: id },
      });

      if (companyRole) {
        await manager.delete(RolePermissionNew, {
          companyRoleId: companyRole.id,
        });
        console.log(
          `Deleted permissions for company role "${companyRole.name}" (ID: ${companyRole.id})`,
        );

        await manager.remove(companyRole);
        console.log(
          `Deleted company role "${companyRole.name}" (ID: ${companyRole.id}) linked to HR role "${hrRole.name}" (ID: ${id})`,
        );
      }

      await manager.remove(hrRole);
      console.log(`Deleted HR role "${hrRole.name}" (ID: ${id})`);
    });
  }
}
