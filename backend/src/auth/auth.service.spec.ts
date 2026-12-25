import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MobileNumberType, ReferralSource, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: JwtService;

  beforeEach(() => {
    const txMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      mentorProfile: {
        findFirst: jest.fn(),
      },
      studentProfile: {
        findFirst: jest.fn().mockResolvedValue(null),
        findUnique: jest.fn().mockResolvedValue(null),
      },
    };

    prisma = {
      $transaction: jest.fn((cb) => cb(txMock)),
      __tx: txMock,
      user: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      menuPermission: {
        findUnique: jest.fn().mockResolvedValue({ permissions: { menus: ['home'] } }),
      },
    };

    jwtService = new JwtService({ secret: 'test-secret' });
    service = new AuthService(prisma, jwtService);
  });

  it('registers a student without email using parent mobile number (non-unique)', async () => {
    prisma.__tx.user.create.mockResolvedValue({
      id: 1,
      email: null,
      fullName: 'Sibling One',
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      isActive: true,
      studentProfile: {
        studentId: 'STU-0001',
        mobileNumber: '9842100101',
        mobileNumberType: MobileNumberType.PARENT,
        referralSource: ReferralSource.DIRECT,
      },
    });

    const res = await service.registerStudent({
      fullName: 'Sibling One',
      mobileNumber: '+91 98421-00101',
      mobileNumberType: MobileNumberType.PARENT,
      password: 'Password@1',
    });

    expect(res.accessToken).toBeTruthy();
    expect(res.user.email).toBeNull();
    expect(res.user.studentProfile.studentId).toBe('STU-0001');
    expect(res.user.studentProfile.mobileNumber).toBe('9842100101');
    expect(res.user.studentProfile.mobileNumberType).toBe(MobileNumberType.PARENT);
  });

  it('registers a student via active mentor referral code', async () => {
    prisma.__tx.mentorProfile.findFirst.mockResolvedValue({ id: 7 });
    prisma.__tx.user.create.mockResolvedValue({
      id: 2,
      email: 'kavya@vetri360.in',
      fullName: 'Kavya S',
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      isActive: true,
      studentProfile: {
        studentId: 'STU-0001',
        mobileNumber: '9876543210',
        mobileNumberType: MobileNumberType.STUDENT,
        referredByMentorId: 7,
        referralSource: ReferralSource.MENTOR_LINK,
      },
    });

    const res = await service.registerStudent({
      fullName: 'Kavya S',
      email: 'kavya@vetri360.in',
      mobileNumber: '9876543210',
      mobileNumberType: MobileNumberType.STUDENT,
      password: 'Password@1',
      referralCode: 'MN-001',
    });

    expect(res.user.studentProfile.referredByMentorId).toBe(7);
    expect(res.user.studentProfile.referralSource).toBe(ReferralSource.MENTOR_LINK);
  });

  it('rejects invalid Indian mobile number', async () => {
    await expect(
      service.registerStudent({
        fullName: 'Test Student',
        mobileNumber: '12345',
        mobileNumberType: MobileNumberType.STUDENT,
        password: 'Password@1',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects invalid or inactive mentor referral code', async () => {
    prisma.__tx.mentorProfile.findFirst.mockResolvedValue(null);
    await expect(
      service.registerStudent({
        fullName: 'Test Student',
        mobileNumber: '9876543210',
        mobileNumberType: MobileNumberType.GUARDIAN,
        password: 'Password@1',
        referralCode: 'INVALID-999',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects duplicate email when email is provided', async () => {
    prisma.__tx.user.findUnique.mockResolvedValue({ id: 99 });
    await expect(
      service.registerStudent({
        fullName: 'Test Student',
        email: 'dup@vetri360.in',
        mobileNumber: '9876543210',
        mobileNumberType: MobileNumberType.STUDENT,
        password: 'Password@1',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('blocks deactivated user on login', async () => {
    const hash = await bcrypt.hash('Admin@123', 10);
    prisma.user.findFirst.mockResolvedValue({
      id: 5,
      email: 'inactive@vetri360.in',
      passwordHash: hash,
      role: Role.MENTOR,
      isActive: false,
    });

    await expect(
      service.login({ identifier: 'inactive@vetri360.in', password: 'Admin@123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
