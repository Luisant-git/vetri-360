import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MobileNumberType, Role, UserStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ enum: Role, example: Role.MENTOR })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({ example: 'Meena R' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  fullName: string;

  @ApiPropertyOptional({ example: 'meena@vetri360.in' })
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value?.trim(),
  )
  @IsOptional()
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  email?: string;

  @ApiProperty({ example: 'Vetri@123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ enum: UserStatus, example: UserStatus.ACTIVE })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  // Student fields
  @ApiPropertyOptional({ example: '9876543210' })
  @IsOptional()
  @IsString()
  mobileNumber?: string;

  @ApiPropertyOptional({ enum: MobileNumberType, example: MobileNumberType.PARENT })
  @IsOptional()
  @IsEnum(MobileNumberType)
  mobileNumberType?: MobileNumberType;

  @ApiPropertyOptional() @IsOptional() @IsString() educationLevel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() groupCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() interestedCourse?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() community?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() gender?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() dob?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() birthTime?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() birthPlace?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() referralCode?: string;

  // Mentor / Counsellor shared area
  @ApiPropertyOptional({ example: 'Madurai' })
  @IsOptional()
  @IsString()
  area?: string;

  // Mentor fields
  @ApiPropertyOptional({ example: 'Vetri360 Head Office' })
  @IsOptional()
  @IsString()
  reportsTo?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  commissionPct?: number;

  // Counsellor fields
  @ApiPropertyOptional({ example: 'Academic Counsellor' })
  @IsOptional()
  @IsString()
  designation?: string;

  @ApiPropertyOptional({ example: 'Engineering (TNEA) & Scholarships' })
  @IsOptional()
  @IsString()
  specialisation?: string;
}
