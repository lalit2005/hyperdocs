import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedSite } from '@/lib/ownership';
import { text } from '@/lib/schemas/fields';
import slugify from '@/lib/slugify';
import prisma from '@/utils/prisma';

const schema = z.object({
  title: text(200, 1),
  description: text(1000),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const siteId = await ownedSite(req.body.siteId, user.id);
  res.json(
    await prisma.blog.create({
      data: { ...input, siteId, slug: slugify(input.title) || undefined },
    }),
  );
});
