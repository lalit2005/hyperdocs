import { ownedNavbarLink } from '@/lib/ownership';
import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  const id = await ownedNavbarLink(req.body.id, user.id);
  await prisma.navbarLink.delete({ where: { id } });
  res.json({ id });
});
