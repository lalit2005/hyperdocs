import { ownedSite } from '@/lib/ownership';
import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  const id = await ownedSite(req.body.siteId, user.id);
  await prisma.site.delete({ where: { id } });
  res.json({ id });
});
