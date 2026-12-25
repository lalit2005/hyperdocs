import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  res.json(
    await prisma.site.findFirst({
      where: { createdBy: user.id, id: String(req.query.siteId) },
      include: {
        feedbacks: { orderBy: { createdAt: 'desc' } },
        blogs: { orderBy: { createdAt: 'desc' } },
        navbarLinks: true,
      },
    }),
  );
}, 'GET');
