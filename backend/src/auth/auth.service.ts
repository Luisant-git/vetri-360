import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, ReferralSource, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  generateNextStudentId,
  normalizeOptionalEmail,
  validateIndianMobile,
} from '../common/utils/student-helper';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterStudentDto } from './dto/register-student.dto';

const USER_PUBLIC_SELECT = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  status: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  studentProfile: {
    include: {
      referredByMentor: {
        select: {
          id: true,
          mentorCode: true,
          referralCode: true,
          user: { select: { fullName: true } },
        },
      },
    },
  },
  mentorProfile: true,
  counsellorProfile: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private signToken(user: { id: number; role: Role; email: string | null }) {
    return this.jwtService.sign({
      sub: user.id,
      role: user.role,
      email: user.email,
    });
  }

  private async getPermissionsForRole(role: Role) {
    const record = await this.prisma.menuPermission.findUnique({
      where: { role },
      select: { permissions: true },
    });
    return record?.permissions ?? { menus: [] };
  }

  async registerStudent(dto: RegisterStudentDto) {
    const mobileNumber = validateIndianMobile(dto.mobileNumber);
    const email = normalizeOptionalEmail(dto.email);
    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        if (email) {
          const existingEmail = await tx.user.findUnique({
            where: { email },
            select: { id: true },
          });
          if (existingEmail) {
            throw new ConflictException(
              'This email is already registered. Please log in.',
            );
          }
        }

        let mentorId: number | null = null;
        let referralSource: ReferralSource = ReferralSource.DIRECT;
        let referredAt: Date | null = null;

        if (dto.referralCode) {
          const mentor = await tx.mentorProfile.findFirst({
            where: {
              referralCode: {
                equals: dto.referralCode.trim(),
                mode: 'insensitive',
              },
              user: { isActive: true },
            },
            select: { id: true },
          });

          if (!mentor) {
            throw new BadRequestException(
              'Invalid or inactive mentor referral code.',
            );
          }

          mentorId = mentor.id;
          referralSource = ReferralSource.MENTOR_LINK;
          referredAt = new Date();
        }

        const studentId = await generateNextStudentId(tx);

        return tx.user.create({
          data: {
            email,
            passwordHash,
            fullName: dto.fullName.trim(),
            role: Role.STUDENT,
            status: UserStatus.ACTIVE,
            isActive: true,
            studentProfile: {
              create: {
                studentId,
                mobileNumber,
                mobileNumberType: dto.mobileNumberType,
                educationLevel: dto.educationLevel,
                groupCode: dto.groupCode,
                interestedCourse: dto.interestedCourse,
                community: dto.community,
                gender: dto.gender,
                dob: dto.dob,
                birthTime: dto.birthTime,
                birthPlace: dto.birthPlace?.trim(),
                referredByMentorId: mentorId,
                referralSource,
                referredAt,
              },
            },
          },
          select: USER_PUBLIC_SELECT,
        });
      });

      const accessToken = this.signToken(created);
      const permissions = await this.getPermissionsForRole(created.role);

      return {
        accessToken,
        user: created,
        permissions,
      };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered.');
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    const rawIdentifier = (dto.identifier || dto.email || '').trim();
    if (!rawIdentifier) {
      throw new BadRequestException('Email or ID is required.');
    }
    const lower = rawIdentifier.toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: lower },
          { studentProfile: { studentId: { equals: rawIdentifier, mode: 'insensitive' } } },
          { mentorProfile: { mentorCode: { equals: rawIdentifier, mode: 'insensitive' } } },
          { counsellorProfile: { counsellorCode: { equals: rawIdentifier, mode: 'insensitive' } } },
        ],
      },
      select: {
        ...USER_PUBLIC_SELECT,
        passwordHash: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account has been deactivated. Please contact Admin.',
      );
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const { passwordHash: _ph, ...safeUser } = user;
    const accessToken = this.signToken(safeUser);
    const permissions = await this.getPermissionsForRole(safeUser.role);

    return {
      accessToken,
      user: safeUser,
      permissions,
    };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_PUBLIC_SELECT,
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account is inactive or not found.');
    }
    const permissions = await this.getPermissionsForRole(user.role);
    return { user, permissions };
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true, isActive: true },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account not found or inactive.');
    }
    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestException('Current password is incorrect.');
    }
    const newHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });
    return { message: 'Password updated successfully.' };
  }
}
