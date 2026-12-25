import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MentorsService {
  constructor(private readonly prisma: PrismaService) {}

  async validateReferralCode(code: string) {
    const trimmed = (code || '').trim();
    const mentor = await this.prisma.mentorProfile.findFirst({
      where: {
        referralCode: { equals: trimmed, mode: 'insensitive' },
        user: { isActive: true },
      },
      select: {
        id: true,
        mentorCode: true,
        referralCode: true,
        area: true,
        user: { select: { fullName: true } },
      },
    });

    if (!mentor) {
      throw new NotFoundException('Invalid or inactive mentor referral code.');
    }

    return {
      valid: true,
      mentor: {
        id: mentor.id,
        mentorCode: mentor.mentorCode,
        referralCode: mentor.referralCode,
        name: mentor.user.fullName,
        area: mentor.area,
      },
    };
  }

  async listMentors() {
    const mentors = await this.prisma.mentorProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            status: true,
            isActive: true,
          },
        },
        _count: { select: { referredStudents: true } },
      },
      orderBy: { mentorCode: 'asc' },
    });

    return mentors.map((m) => ({
      id: m.id,
      userId: m.userId,
      mentorCode: m.mentorCode,
      referralCode: m.referralCode,
      name: m.user.fullName,
      email: m.user.email,
      area: m.area,
      reportsTo: m.reportsTo,
      commissionPct: m.commissionPct,
      admissionsCount: m.admissionsCount,
      referredCount: m._count.referredStudents,
      status: m.user.status,
      isActive: m.user.isActive,
    }));
  }

  async getReferralsForUser(userId: number) {
    const mentor = await this.prisma.mentorProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { fullName: true, email: true } },
        referredStudents: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                status: true,
                isActive: true,
                createdAt: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!mentor) {
      throw new NotFoundException('Mentor profile not found.');
    }

    return {
      mentor: {
        id: mentor.id,
        mentorCode: mentor.mentorCode,
        referralCode: mentor.referralCode,
        name: mentor.user.fullName,
        area: mentor.area,
      },
      students: mentor.referredStudents,
    };
  }

  async getReferralsByMentorCodeOrId(codeOrId: string) {
    const isNumeric = /^\d+$/.test(codeOrId);
    const mentor = await this.prisma.mentorProfile.findFirst({
      where: isNumeric
        ? { id: Number(codeOrId) }
        : { mentorCode: { equals: codeOrId, mode: 'insensitive' } },
      include: {
        user: { select: { fullName: true, email: true } },
        referredStudents: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                status: true,
                isActive: true,
                createdAt: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!mentor) {
      throw new NotFoundException('Mentor not found.');
    }

    return {
      mentor: {
        id: mentor.id,
        mentorCode: mentor.mentorCode,
        referralCode: mentor.referralCode,
        name: mentor.user.fullName,
        area: mentor.area,
      },
      students: mentor.referredStudents,
    };
  }
}
