import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { BASE_URL } from '@/lib/base-url';
import { link, repoLink, slug, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  ogImageUrl: link,
  repoLink,
  siteName: text(100, 1),
  siteDescription: text(150, 1),
  siteSlug: slug,
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  // A JSX attribute in braces accepts any JSON string, whatever quotes it has.
  const attr = (value: string) => `{${JSON.stringify(value)}}`;

  res.json(
    await prisma.site.create({
      data: {
        ...input,
        createdBy: user.id,
        navbarCta: `GitHub|||${input.repoLink}`,
        footerText: `Created with [Hyperdocs](${BASE_URL})`,
        navbarLinks: {
          create: { link: `/${input.siteSlug}/docs`, linkText: 'Docs' },
        },
        homePage: `<Hero1 heading=${attr(input.siteName)} link="/${
          input.siteSlug
        }/docs" description=${attr(input.siteDescription)}/>

<Features1 features={[
{"title": "Feature 1", "description": "Change these in the dashboard"},

{"title": "Feature 2", "description": "Change these in the dashboard"},

{"title": "Feature 3", "description": "Change these in the dashboard"}

]} />`,
      },
    }),
  );
});
