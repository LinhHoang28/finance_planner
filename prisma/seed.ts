import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { prisma } from '../lib/prisma';
import { ROWS, WISHLIST } from './seed-data';

const EMAIL = 'demo@phy10615.vn';
const DEMO_PASSWORD = 'password1234';

async function main() {
  await prisma.user.deleteMany({
    where: { email: EMAIL },
  });
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const { id: userId } = await prisma.user.create({
    data: {
      email: EMAIL,
      name: 'Sinh viên demo',
      emailVerified: true,
    },
  });
  await prisma.account.create({
    data: {
      id: randomUUID(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: passwordHash,
    },
  });
  await prisma.transaction.createMany({
    data: ROWS.map((r) => ({ ...r, userId })),
  });
  await prisma.wishlistItem.createMany({
    data: WISHLIST.map((w) => ({ ...w, userId })),
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
