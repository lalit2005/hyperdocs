import { ownedBlog } from '@/lib/ownership';
import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  const { id } = await ownedBlog(req.body.blogId, user.id);
  await prisma.blog.delete({ where: { id } });
  res.json({ id });
});
