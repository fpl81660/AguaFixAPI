import { IsBoolean, IsEmail, IsNotEmpty, IsString, MinLength, ValidateIf } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isNotificationEnabled?: boolean;
}
