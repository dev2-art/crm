import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Request() req, @Body() createUserDto: CreateUserDto) {
    const companyId = req.user.companyId;
    const actorUserId = req.user.sub;
    return this.usersService.create(companyId, createUserDto, actorUserId);
  }

  @Get()
  async findAll(@Request() req) {
    const companyId = req.user.companyId;
    return this.usersService.findAll(companyId);
  }

  @Get('employee-lookup')
  async getEmployeeLookup(@Request() req) {
    const companyId = req.user.companyId;
    return this.usersService.getEmployeeLookup(companyId);
  }

  @Get('available-modules')
  async getAvailableModules(@Request() req) {
    const companyId = req.user.companyId;
    const roleId = req.query.roleId ? parseInt(req.query.roleId) : undefined;
    return this.usersService.getAvailableModules(companyId, roleId);
  }

  @Get('available-features')
  async getAvailableFeatures(@Request() req) {
    const companyId = req.user.companyId;
    return this.usersService.getAvailableFeatures(companyId);
  }

  @Get('roles')
  async getRoles(@Request() req) {
    const companyId = req.user.companyId;
    return this.usersService.getRolesLookup(companyId);
  }

  @Get('departments')
  async getDepartments(@Request() req) {
    const companyId = req.user.companyId;
    return this.usersService.getDepartmentsLookup(companyId);
  }

  @Get('me/permissions')
  async getMyPermissions(@Request() req) {
    const userId = req.user.id;
    const companyId = req.user.companyId;
    return this.usersService.getUserPermissions(userId, companyId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id', ParseIntPipe) id: number) {
    const companyId = req.user.companyId;
    return this.usersService.findOne(companyId, id);
  }

  @Put(':id')
  async update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const companyId = req.user.companyId;
    const actorUserId = req.user.sub;
    return this.usersService.update(companyId, id, updateUserDto, actorUserId);
  }

  @Patch(':id/deactivate')
  async deactivate(@Request() req, @Param('id', ParseIntPipe) id: number) {
    const companyId = req.user.companyId;
    const actorUserId = req.user.sub;
    return this.usersService.deactivate(companyId, id, actorUserId);
  }

  @Patch(':id/activate')
  async activate(@Request() req, @Param('id', ParseIntPipe) id: number) {
    const companyId = req.user.companyId;
    const actorUserId = req.user.sub;
    return this.usersService.activate(companyId, id, actorUserId);
  }

  @Post(':id/reset-password')
  async resetPassword(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    const companyId = req.user.companyId;
    const actorUserId = req.user.sub;
    return this.usersService.resetPassword(
      companyId,
      id,
      resetPasswordDto,
      actorUserId,
    );
  }

  @Post('change-password')
  async changePassword(
    @Request() req,
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    const userId = req.user.sub;
    return this.usersService.changePassword(
      userId,
      body.currentPassword,
      body.newPassword,
    );
  }
}
