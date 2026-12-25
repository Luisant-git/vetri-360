import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  MobileNumberType,
  Prisma,
  ReferralSource,
  Role,
  UserStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  generateNextStudentId,
  normalizeOptionalEmail,
  validateIndianMobile,
} from '../common/utils/student-helper';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, UpdateUserStatusDto } from './dto/update-user.dto';

const USER_SELECT = {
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
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private async generateNextCode(
    prefix: 'MN' | 'TM',
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    if (prefix === 'MN') {
      const latest = await tx.mentorProfile.findFirst({
        orderBy: { id: 'desc' },
        select: { mentorCode: true },
      });
      let n = latest?.mentorCode
        ? Number(/^MN-(\d+)$/i.exec(latest.mentorCode)?.[1] || 0) + 1
        : 1;
      while (true) {
        const code = `MN-${String(n).padStart(3, '0')}`;
        const exists = await tx.mentorProfile.findUnique({
          where: { mentorCode: code },
          select: { id: true },
        });
        if (!exists) return code;
        n += 1;
      }
    }

    const latest = await tx.counsellorProfile.findFirst({
      orderBy: { id: 'desc' },
      select: { counsellorCode: true },
    });
    let n = latest?.counsellorCode
      ? Number(/^TM-(\d+)$/i.exec(latest.counsellorCode)?.[1] || 0) + 1
      : 1;
    while (true) {
      const code = `TM-${String(n).padStart(3, '0')}`;
      const exists = await tx.counsellorProfile.findUnique({
        where: { counsellorCode: code },
        select: { id: true },
      });
      if (!exists) return code;
      n += 1;
    }
  }

  async findAll(filters?: { role?: Role; status?: UserStatus; search?: string }) {
    const where: Prisma.UserWhereInput = {};
    if (filters?.role) where.role = filters.role;
    if (filters?.status) where.status = filters.status;
    if (filters?.search?.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { studentProfile: { studentId: { contains: q, mode: 'insensitive' } } },
        { studentProfile: { mobileNumber: { contains: q } } },
        { mentorProfile: { mentorCode: { contains: q, mode: 'insensitive' } } },
        { counsellorProfile: { counsellorCode: { contains: q, mode: 'insensitive' } } },
      ];
    }

    return this.prisma.user.findMany({
      where,
      select: USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateUserDto, adminUserId: number) {
    const email = normalizeOptionalEmail(dto.email);
    if (dto.role !== Role.STUDENT && !email) {
      throw new BadRequestException(
        `Email is required when creating a ${dto.role} account.`,
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const status = dto.status ?? UserStatus.ACTIVE;
    const isActive = status === UserStatus.ACTIVE;

    try {
      return await this.prisma.$transaction(async (tx) => {
        if (email) {
          const existing = await tx.user.findUnique({
            where: { email },
            select: { id: true },
          });
          if (existing) {
            throw new ConflictException('Email is already registered.');
          }
        }

        if (dto.role === Role.STUDENT) {
          if (!dto.mobileNumber) {
            throw new BadRequestException('Mobile number is required for students.');
          }
          const mobileNumber = validateIndianMobile(dto.mobileNumber);
          const mobileNumberType = dto.mobileNumberType ?? MobileNumberType.STUDENT;
          const studentId = await generateNextStudentId(tx);

          let mentorId: number | null = null;
          let referralSource: ReferralSource = ReferralSource.ADMIN_CREATED;
          let referredAt: Date | null = null;

          if (dto.referralCode) {
            const mentor = await tx.mentorProfile.findFirst({
              where: {
                referralCode: { equals: dto.referralCode.trim(), mode: 'insensitive' },
                user: { isActive: true },
              },
              select: { id: true },
            });
            if (!mentor) {
              throw new BadRequestException('Invalid or inactive mentor referral code.');
            }
            mentorId = mentor.id;
            referralSource = ReferralSource.MENTOR_LINK;
            referredAt = new Date();
          }

          return tx.user.create({
            data: {
              email,
              passwordHash,
              fullName: dto.fullName.trim(),
              role: Role.STUDENT,
              status,
              isActive,
              createdById: adminUserId,
              studentProfile: {
                create: {
                  studentId,
                  mobileNumber,
                  mobileNumberType,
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
            select: USER_SELECT,
          });
        }

        if (dto.role === Role.MENTOR) {
          if (!dto.area?.trim()) {
            throw new BadRequestException('Area is required for mentors.');
          }
          const mentorCode = await this.generateNextCode('MN', tx);
          return tx.user.create({
            data: {
              email,
              passwordHash,
              fullName: dto.fullName.trim(),
              role: Role.MENTOR,
              status,
              isActive,
              createdById: adminUserId,
              mentorProfile: {
                create: {
                  mentorCode,
                  referralCode: mentorCode,
                  area: dto.area.trim(),
                  reportsTo: dto.reportsTo?.trim() || 'Vetri360 Head Office',
                  commissionPct: dto.commissionPct ?? 6,
                },
              },
            },
            select: USER_SELECT,
          });
        }

        if (dto.role === Role.COUNSELLOR) {
          if (!dto.area?.trim()) {
            throw new BadRequestException('Area is required for counsellors.');
          }
          const counsellorCode = await this.generateNextCode('TM', tx);
          return tx.user.create({
            data: {
              email,
              passwordHash,
              fullName: dto.fullName.trim(),
              role: Role.COUNSELLOR,
              status,
              isActive,
              createdById: adminUserId,
              counsellorProfile: {
                create: {
                  counsellorCode,
                  designation: dto.designation?.trim() || 'Academic Counsellor',
                  area: dto.area.trim(),
                  specialisation: dto.specialisation?.trim(),
                },
              },
            },
            select: USER_SELECT,
          });
        }

        return tx.user.create({
          data: {
            email,
            passwordHash,
            fullName: dto.fullName.trim(),
            role: Role.ADMIN,
            status,
            isActive,
            createdById: adminUserId,
          },
          select: USER_SELECT,
        });
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('Email or user code already exists.');
      }
      throw err;
    }
  }

  async update(id: number, dto: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      include: {
        studentProfile: true,
        mentorProfile: true,
        counsellorProfile: true,
      },
    });
    if (!existing) {
      throw new NotFoundException('User not found.');
    }

    const email =
      dto.email !== undefined ? normalizeOptionalEmail(dto.email) : undefined;
    if (email && email !== existing.email) {
      const taken = await this.prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (taken) throw new ConflictException('Email is already in use.');
    }

    const data: Prisma.UserUpdateInput = {};
    if (dto.fullName !== undefined) data.fullName = dto.fullName.trim();
    if (email !== undefined) data.email = email;
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 10);
    if (dto.status !== undefined) {
      data.status = dto.status;
      data.isActive = dto.status === UserStatus.ACTIVE;
    } else if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
      data.status = dto.isActive ? UserStatus.ACTIVE : UserStatus.INACTIVE;
    }

    if (existing.role === Role.STUDENT && existing.studentProfile) {
      const studentUpdate: Prisma.StudentProfileUpdateInput = {};
      if (dto.mobileNumber !== undefined) {
        studentUpdate.mobileNumber = validateIndianMobile(dto.mobileNumber);
      }
      if (dto.mobileNumberType !== undefined) {
        studentUpdate.mobileNumberType = dto.mobileNumberType;
      }
      if (dto.educationLevel !== undefined) studentUpdate.educationLevel = dto.educationLevel;
      if (dto.groupCode !== undefined) studentUpdate.groupCode = dto.groupCode;
      if (dto.interestedCourse !== undefined) studentUpdate.interestedCourse = dto.interestedCourse;
      if (dto.community !== undefined) studentUpdate.community = dto.community;
      if (dto.gender !== undefined) studentUpdate.gender = dto.gender;
      if (dto.dob !== undefined) studentUpdate.dob = dto.dob;
      if (dto.birthTime !== undefined) studentUpdate.birthTime = dto.birthTime;
      if (dto.birthPlace !== undefined) studentUpdate.birthPlace = dto.birthPlace;
      if (Object.keys(studentUpdate).length > 0) {
        data.studentProfile = { update: studentUpdate };
      }
    }

    if (existing.role === Role.MENTOR && existing.mentorProfile) {
      const mentorUpdate: Prisma.MentorProfileUpdateInput = {};
      if (dto.area !== undefined) mentorUpdate.area = dto.area.trim();
      if (dto.reportsTo !== undefined) mentorUpdate.reportsTo = dto.reportsTo.trim();
      if (dto.commissionPct !== undefined) mentorUpdate.commissionPct = dto.commissionPct;
      if (Object.keys(mentorUpdate).length > 0) {
        data.mentorProfile = { update: mentorUpdate };
      }
    }

    if (existing.role === Role.COUNSELLOR && existing.counsellorProfile) {
      const counsellorUpdate: Prisma.CounsellorProfileUpdateInput = {};
      if (dto.area !== undefined) counsellorUpdate.area = dto.area.trim();
      if (dto.designation !== undefined) counsellorUpdate.designation = dto.designation.trim();
      if (dto.specialisation !== undefined) counsellorUpdate.specialisation = dto.specialisation.trim();
      if (Object.keys(counsellorUpdate).length > 0) {
        data.counsellorProfile = { update: counsellorUpdate };
      }
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: USER_SELECT,
    });
  }

  async updateStatus(id: number, dto: UpdateUserStatusDto) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found.');

    let nextActive = !user.isActive;
    let nextStatus: UserStatus = nextActive ? UserStatus.ACTIVE : UserStatus.INACTIVE;

    if (dto.status !== undefined) {
      nextStatus = dto.status;
      nextActive = dto.status === UserStatus.ACTIVE;
    } else if (dto.isActive !== undefined) {
      nextActive = dto.isActive;
      nextStatus = dto.isActive ? UserStatus.ACTIVE : UserStatus.INACTIVE;
    }

    return this.prisma.user.update({
      where: { id },
      data: { isActive: nextActive, status: nextStatus },
      select: USER_SELECT,
    });
  }
}
