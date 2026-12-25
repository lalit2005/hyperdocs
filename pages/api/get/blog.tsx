import { ownedBlog } from '@/lib/ownership';
import requireSession from '@/lib/require-session';

export default requireSession(async (req, res, user) => {
  res.json(await ownedBlog(req.query.blogId, user.id));
}, 'GET');
