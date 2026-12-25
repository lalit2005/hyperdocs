import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedSite } from '@/lib/ownership';
import { link, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  siteName: text(100, 1),
  siteDescription: text(300, 1),
  ogImageUrl: link,
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const id = await ownedSite(req.body.siteId, user.id);
  res.json(await prisma.site.update({ where: { id }, data: input }));
});
