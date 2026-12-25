import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { ZodError } from 'zod';
import { authOptions } from '@/lib/auth';
import { HttpError } from '@/lib/ownership';
import type { ApiRoute, User } from 'types/types';

const requireSession =
  (apiRoute: ApiRoute, method: 'GET' | 'POST' = 'POST') =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    if (req.method !== method) {
      res.setHeader('Allow', method);
      return res.status(405).json({ message: 'Method not allowed' });
    }
    try {
      const session = await getServerSession(req, res, authOptions);
      const user = session?.user as User | undefined;
      if (!user?.id) {
        return res.status(401).json({ status: 401, message: 'Unauthorized' });
      }
      return await apiRoute(req, res, user);
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ message: error.message });
      }
      if (error instanceof ZodError) {
        return res
          .status(400)
          .json({ message: error.issues[0]?.message ?? 'Invalid input' });
      }
      if ((error as { code?: string })?.code === 'P2002') {
        return res.status(409).json({ message: 'That slug is already taken' });
      }
      console.error(req.url, error);
      return res.status(500).json({ message: 'Something went wrong' });
    }
  };

export default requireSession;
