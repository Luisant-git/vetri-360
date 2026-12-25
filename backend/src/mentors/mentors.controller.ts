import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { MentorsService } from './mentors.service';

@ApiTags('Mentors & Referrals')
@Controller('mentors')
export class MentorsController {
  constructor(private readonly mentorsService: MentorsService) {}

  @Get('referral/:code')
  @ApiOperation({ summary: 'Validate a mentor referral code (public)' })
  validateReferral(@Param('code') code: string) {
    return this.mentorsService.validateReferralCode(code);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COUNSELLOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all mentors with referral counts' })
  listMentors() {
    return this.mentorsService.listMentors();
  }

  @Get('me/referrals')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get logged-in mentor referral link & referred students' })
  getMyReferrals(@CurrentUser() user: { id: number }) {
    return this.mentorsService.getReferralsForUser(user.id);
  }

  @Get(':codeOrId/referrals')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COUNSELLOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get referred students for a specific mentor' })
  getMentorReferrals(@Param('codeOrId') codeOrId: string) {
    return this.mentorsService.getReferralsByMentorCodeOrId(codeOrId);
  }
}
