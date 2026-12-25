import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiPropertyOptional({
    description: 'Email address, Student ID (STU-xxxx), or Mentor/Counsellor code',
    example: 'admin@vetri360.in',
  })
  @IsOptional()
  @IsString()
  identifier?: string;

  @ApiPropertyOptional({
    description: 'Email address (alias for identifier)',
    example: 'admin@vetri360.in',
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ example: 'Admin@123' })
  @IsString()
  @MinLength(1)
  password: string;
}
