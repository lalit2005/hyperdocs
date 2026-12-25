import prisma from '@/utils/prisma';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const id = (value: unknown) => {
  if (typeof value !== 'string' || !value) {
    throw new HttpError(400, 'Missing id');
  }
  return value;
};

const found = <T>(row: T | null): T => {
  // 404 rather than 403, so ids of other people's data are not confirmed.
  if (!row) throw new HttpError(404, 'Not found');
  return row;
};

export const ownedSite = async (siteId: unknown, userId: string) =>
  found(
    await prisma.site.findFirst({
      where: { id: id(siteId), createdBy: userId },
      select: { id: true },
    }),
  ).id;

export const ownedBlog = async (blogId: unknown, userId: string) =>
  found(
    await prisma.blog.findFirst({
      where: { id: id(blogId), site: { createdBy: userId } },
    }),
  );

export const ownedFeedback = async (feedbackId: unknown, userId: string) =>
  found(
    await prisma.feedback.findFirst({
      where: { id: id(feedbackId), site: { createdBy: userId } },
      select: { id: true },
    }),
  ).id;

export const ownedNavbarLink = async (linkId: unknown, userId: string) =>
  found(
    await prisma.navbarLink.findFirst({
      where: { id: id(linkId), site: { createdBy: userId } },
      select: { id: true },
    }),
  ).id;
