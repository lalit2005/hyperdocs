import { z } from 'zod';
import requireSession from '@/lib/require-session';
import { ownedBlog } from '@/lib/ownership';
import { LONG, text } from '@/lib/schemas/fields';
import prisma from '@/utils/prisma';

const schema = z.object({
  content: text(LONG),
});

export default requireSession(async (req, res, user) => {
  const input = schema.parse(req.body);
  const { id } = await ownedBlog(req.body.blogId, user.id);
  res.json(await prisma.blog.update({ where: { id }, data: input }));
});
