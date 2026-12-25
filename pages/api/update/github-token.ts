import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedSite } from '@/lib/ownership';
import { text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  ghToken: text(300).nullish(),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const id = await ownedSite(req.body.siteId, user.id);
  res.json(
    await prisma.site.update({
      where: { id },
      data: {
        gitHubAccessToken:
          input.ghToken === undefined
            ? undefined
            : input.ghToken?.trim() || null,
      },
    }),
  );
});
