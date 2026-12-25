import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedBlog } from '@/lib/ownership';
import { optionalLink, slug, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  siteSlug: slug,
  title: text(200, 1),
  description: text(1000),
  postedBy: text(100).optional(),
  ogImageUrl: optionalLink,
});

export default requireSession(async (req, res, user) => {
  const { siteSlug, ...input } = schema.parse(req.body);
  const { id } = await ownedBlog(req.body.blogId, user.id);
  res.json(
    await prisma.blog.update({
      where: { id },
      data: { slug: siteSlug, ...input },
    }),
  );
});
