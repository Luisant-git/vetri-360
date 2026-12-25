import { PrismaClient, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@vetri360.in')
    .trim()
    .toLowerCase();
  const fullName = (process.env.ADMIN_NAME || 'Vetri360 Admin').trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      fullName,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      fullName,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
    },
  });

  const rolePermissions: Array<[Role, string[]]> = [
    [
      Role.ADMIN,
      ['overview', 'team', 'agents', 'students', 'bookings', 'master', 'colleges'],
    ],
    [Role.COUNSELLOR, ['overview', 'team', 'agents', 'students', 'bookings']],
    [Role.MENTOR, ['overview', 'my-referrals', 'students']],
    [
      Role.STUDENT,
      ['home', 'for-you', 'journey', 'fees', 'funding', 'mentorship', 'ai'],
    ],
  ];

  for (const [role, menus] of rolePermissions) {
    await prisma.menuPermission.upsert({
      where: { role },
      update: { permissions: { menus } },
      create: { role, permissions: { menus } },
    });
  }

  console.log('Admin seed completed:', admin);
}

main()
  .catch((err) => {
    console.error('Admin seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
