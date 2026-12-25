import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedSite } from '@/lib/ownership';
import { link, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  link,
  linkText: text(100, 1),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const siteId = await ownedSite(req.body.siteId, user.id);
  res.json(await prisma.navbarLink.create({ data: { ...input, siteId } }));
});
