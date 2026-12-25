import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

export function normalizeIndianMobile(raw: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateIndianMobile(raw: string): string {
  const normalized = normalizeIndianMobile(raw);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    throw new BadRequestException(
      'Please enter a valid 10-digit Indian mobile number (starting with 6-9).',
    );
  }
  return normalized;
}

export function normalizeOptionalEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

export async function generateNextStudentId(
  tx: Prisma.TransactionClient,
): Promise<string> {
  const latest = await tx.studentProfile.findFirst({
    orderBy: { id: 'desc' },
    select: { studentId: true },
  });
  let nextNum = 1;
  if (latest?.studentId) {
    const match = /^STU-(\d+)$/i.exec(latest.studentId);
    if (match) {
      nextNum = Number(match[1]) + 1;
    }
  }
  while (true) {
    const candidate = `STU-${String(nextNum).padStart(4, '0')}`;
    const exists = await tx.studentProfile.findUnique({
      where: { studentId: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    nextNum += 1;
  }
}
