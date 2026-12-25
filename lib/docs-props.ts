import type { GetStaticPropsResult } from 'next';
import type { DocsPageProps } from 'types/types';
import prisma from '@/utils/prisma';
import { capitalize } from './capitalize';
import { getNextItem, getPreviousItem } from './get-next-item';
import { getFile, getSidebar, GitHubError } from './github';
import { compileMdx } from './mdx';
import { toPublicSite } from './public-site';

const REVALIDATE = 15 * 60;

export const getDocsProps = async (
  slug: string,
  filename: string,
): Promise<GetStaticPropsResult<DocsPageProps>> => {
  const site = await prisma.site.findUnique({
    where: { siteSlug: slug },
    include: { navbarLinks: true },
  });
  if (!site) return { notFound: true, revalidate: 60 };

  try {
    const sidebar = await getSidebar(site);
    let source: string;
    if (filename === 'index') {
      const first = sidebar.find((item) => !item.startsWith('- '));
      source = await getFile(site, 'index.md').catch((error) => {
        if (error instanceof GitHubError && error.status === 404 && first) {
          return getFile(site, `${first}.md`);
        }
        throw error;
      });
    } else {
      const title = capitalize(filename.replace(/-/g, ' '));
      source = `# ${title}\n\n${await getFile(site, `${filename}.md`)}`;
    }

    return {
      props: {
        content: await compileMdx(source.trim()),
        site: toPublicSite(site),
        sidebar,
        filename,
        nextPage: getNextItem(sidebar, filename) ?? null,
        prevPage: getPreviousItem(sidebar, filename) ?? null,
      },
      revalidate: REVALIDATE,
    };
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) {
      return { notFound: true, revalidate: 60 };
    }
    // Rethrow outages and rate limits: Next keeps serving the last good page.
    throw error;
  }
};
