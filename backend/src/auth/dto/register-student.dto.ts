import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MobileNumberType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterStudentDto {
  @ApiProperty({ example: 'Kavya S' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  fullName: string;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  @IsNotEmpty({ message: 'Mobile number is required.' })
  mobileNumber: string;

  @ApiProperty({ enum: MobileNumberType, example: MobileNumberType.STUDENT })
  @IsEnum(MobileNumberType, {
    message: 'mobileNumberType must be STUDENT, PARENT, or GUARDIAN.',
  })
  mobileNumberType: MobileNumberType;

  @ApiPropertyOptional({ example: 'kavya@vetri360.in' })
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value?.trim(),
  )
  @IsOptional()
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  email?: string;

  @ApiProperty({ example: 'Vetri@123', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters.' })
  password: string;

  @ApiPropertyOptional({ example: 'MN-001' })
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value?.trim(),
  )
  @IsOptional()
  @IsString()
  referralCode?: string;

  @ApiPropertyOptional({ example: '12th' })
  @IsOptional()
  @IsString()
  educationLevel?: string;

  @ApiPropertyOptional({ example: 'cs' })
  @IsOptional()
  @IsString()
  groupCode?: string;

  @ApiPropertyOptional({ example: 'B.E / B.Tech (Engineering)' })
  @IsOptional()
  @IsString()
  interestedCourse?: string;

  @ApiPropertyOptional({ example: 'BC' })
  @IsOptional()
  @IsString()
  community?: string;

  @ApiPropertyOptional({ example: 'Female' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: '2008-05-14' })
  @IsOptional()
  @IsString()
  dob?: string;

  @ApiPropertyOptional({ example: '09:30' })
  @IsOptional()
  @IsString()
  birthTime?: string;

  @ApiPropertyOptional({ example: 'Perambalur' })
  @IsOptional()
  @IsString()
  birthPlace?: string;
}
