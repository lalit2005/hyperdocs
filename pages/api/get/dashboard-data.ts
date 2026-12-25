import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  res.json(
    await prisma.site.findMany({
      where: { createdBy: user.id },
      orderBy: { updatedAt: 'desc' },
    }),
  );
}, 'GET');
