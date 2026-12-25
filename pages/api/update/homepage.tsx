import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedSite } from '@/lib/ownership';
import { LONG, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  homepage: text(LONG).nullish(),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const id = await ownedSite(req.body.siteId, user.id);
  res.json(
    await prisma.site.update({
      where: { id },
      data: { homePage: input.homepage },
    }),
  );
});
