import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'Vetri@123' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'NewPass@123', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'New password must be at least 6 characters.' })
  newPassword: string;
}
