import type { NextApiHandler } from 'next';
import { z } from 'zod';
import { BASE_URL } from '@/lib/base-url';
import prisma from '@/utils/prisma';

const schema = z.object({
  siteId: z.string().min(1).max(100),
  feedback: z.string().trim().min(1).max(5000),
  stars: z.number().int().min(1).max(5),
  sentBy: z.string().trim().max(200).nullish(),
});

// Public endpoint: never include the site itself in the response, because it
// holds the owner's GitHub token.
const handler: NextApiHandler = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid feedback' });
  }
  const { siteId, feedback, stars, sentBy } = parsed.data;

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { siteName: true, web3formsKey: true },
  });
  if (!site) return res.status(404).json({ message: 'Site not found' });

  await prisma.feedback.create({ data: { siteId, feedback, stars, sentBy } });

  if (site.web3formsKey) {
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: site.web3formsKey,
          subject: `New feedback for ${site.siteName}`,
          feedback,
          stars,
          'View in Hyperdocs dashboard': `${BASE_URL}/dashboard/${siteId}/feedbacks`,
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      console.error('Could not send the feedback email', error);
    }
  }

  res.json({ success: true });
};

export default handler;
