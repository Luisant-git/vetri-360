import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

export interface JwtPayload {
  sub: number;
  role: string;
  email: string | null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        isActive: true,
        studentProfile: {
          select: {
            id: true,
            studentId: true,
            mobileNumber: true,
            mobileNumberType: true,
            referredByMentorId: true,
          },
        },
        mentorProfile: {
          select: {
            id: true,
            mentorCode: true,
            referralCode: true,
            area: true,
          },
        },
        counsellorProfile: {
          select: {
            id: true,
            counsellorCode: true,
            designation: true,
            area: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        'Your account is inactive or no longer exists.',
      );
    }

    return user;
  }
}
