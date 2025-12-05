import { IsEmail, IsOptional } from 'class-validator';

export class GenerateCredentialsDto {
  @IsOptional()
  @IsEmail()
  email?: string;
}
