import { ownedFeedback } from '@/lib/ownership';
import requireSession from '@/lib/require-session';
import prisma from '@/utils/prisma';

export default requireSession(async (req, res, user) => {
  const id = await ownedFeedback(req.body.feedbackId, user.id);
  await prisma.feedback.delete({ where: { id } });
  res.json({ id });
});
