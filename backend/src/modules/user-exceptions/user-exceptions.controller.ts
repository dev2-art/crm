import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserExceptionsService } from './user-exceptions.service';
import { UpdateUserExceptionsDto } from './dto/update-user-exceptions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserExceptionsController {
  constructor(private readonly userExceptionsService: UserExceptionsService) {}

  @Get(':userId/exceptions')
  async getUserExceptions(@Param('userId') userId: string, @Request() req) {
    return this.userExceptionsService.getUserExceptions(
      +userId,
      req.user.companyId,
    );
  }

  @Post(':userId/exceptions')
  @HttpCode(HttpStatus.OK)
  async updateUserExceptions(
    @Param('userId') userId: string,
    @Body() updateDto: UpdateUserExceptionsDto,
    @Request() req,
  ) {
    if (!req.user.isTenantAdmin && !req.user.isSystemOwner) {
      throw new Error('Only tenant admins can update user exceptions');
    }

    return this.userExceptionsService.updateUserExceptions(
      +userId,
      req.user.companyId,
      updateDto,
      req.user.id,
    );
  }
}
