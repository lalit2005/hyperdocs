import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  res.json(
    await prisma.blog.findMany({
      where: { siteId: String(req.query.siteId), site: { createdBy: user.id } },
    }),
  );
}, 'GET');
