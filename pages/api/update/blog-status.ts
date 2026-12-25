import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedBlog } from '@/lib/ownership';
import prisma from '@/utils/prisma';

const schema = z.object({
  isPublished: z.boolean(),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const { id } = await ownedBlog(req.body.blogId, user.id);
  res.json(
    await prisma.blog.update({
      where: { id },
      data: { published: input.isPublished },
    }),
  );
});
