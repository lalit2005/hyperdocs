import { listDocs } from '@/lib/github';
import { ownedSite } from '@/lib/ownership';
import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  const id = await ownedSite(req.query.siteId, user.id);
  const site = await prisma.site.findUniqueOrThrow({ where: { id } });
  res.json(await listDocs(site).catch(() => []));
}, 'GET');
