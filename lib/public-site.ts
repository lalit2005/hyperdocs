import type { NavbarLink, Site } from '@prisma/client';
import { parseRepo } from './github';

/** The parts of a site that are safe to send to every visitor. */
export interface PublicSite {
  id: string;
  slug: string;
  name: string;
  description: string;
  ogImageUrl: string;
  navLinks: Pick<NavbarLink, 'id' | 'link' | 'linkText'>[];
  navbarCta: string;
  footerText: string;
  announcement: { text: string; url: string } | null;
  editUrl: string;
}

export const toPublicSite = (
  site: Site & { navbarLinks: NavbarLink[] },
): PublicSite => {
  const [text, url] = site.announcement?.split('|||') ?? [];
  const repo = parseRepo(site.repoLink);
  return {
    id: site.id,
    slug: site.siteSlug,
    name: site.siteName,
    description: site.siteDescription,
    ogImageUrl: site.ogImageUrl,
    navLinks: site.navbarLinks.map(({ id, link, linkText }) => ({
      id,
      link,
      linkText,
    })),
    navbarCta: site.navbarCta ?? '',
    footerText: site.footerText ?? '',
    announcement: text && url ? { text, url } : null,
    editUrl: repo
      ? `https://github.com/${repo.owner}/${repo.repo}/tree/HEAD/${
          site.docsFolder || 'docs'
        }`
      : '',
  };
};
