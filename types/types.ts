import type { MdxDocument } from '@/lib/mdx';
import type { PublicSite } from '@/lib/public-site';
import type { NextApiRequest, NextApiResponse } from 'next';

export type ApiRoute = (
  req: NextApiRequest,
  res: NextApiResponse,
  data: User,
) => Promise<unknown>;

export interface User {
  name?: string;
  email?: string;
  image?: string;
  id: string;
}

export interface NewSite {
  siteName: string;
  siteDescription: string;
  repoLink: string;
  ogImageUrl: string;
  siteSlug: string;
}

export interface DocsPageProps {
  content: MdxDocument;
  site: PublicSite;
  sidebar: string[];
  filename: string;
  nextPage: string | null;
  prevPage: string | null;
}
