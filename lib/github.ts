import type { NavbarLink, Site } from '@prisma/client';

export type SiteWithLinks = Site & { navbarLinks: NavbarLink[] };

export class GitHubError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const parseRepo = (repoLink: string) => {
  const match =
    /^(?:https?:\/\/(?:www\.)?github\.com\/|git@github\.com:)([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i.exec(
      repoLink.trim(),
    );
  return match ? { owner: match[1], repo: match[2] } : null;
};

/**
 * A site's own token is used when it has one. Otherwise we authenticate as the
 * OAuth app, which raises the limit from 60 to 5,000 requests an hour but can
 * only ever see public repositories.
 */
const authorization = (siteToken?: string | null) => {
  if (siteToken) return `Bearer ${siteToken}`;
  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
  return id && secret
    ? `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`
    : undefined;
};

const contents = async (site: Site, path: string, accept: string) => {
  const repo = parseRepo(site.repoLink);
  if (!repo) throw new GitHubError(404, 'Invalid repository link');
  const folder = (site.docsFolder || 'docs').replace(/^\/+|\/+$/g, '');
  const url = `https://api.github.com/repos/${repo.owner}/${
    repo.repo
  }/contents/${[...folder.split('/'), ...path.split('/')]
    .filter((part) => part && part !== '.' && part !== '..')
    .map(encodeURIComponent)
    .join('/')}`;
  const request = (auth?: string) =>
    fetch(url, {
      headers: {
        Accept: accept,
        'User-Agent': 'hyperdocs',
        ...(auth ? { Authorization: auth } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    });

  let res = await request(authorization(site.gitHubAccessToken));
  // An expired token must not take down docs that live in a public repository.
  if (res.status === 401) res = await request();
  if (!res.ok)
    throw new GitHubError(res.status, `GitHub returned ${res.status}`);
  return res;
};

export const getFile = async (site: Site, name: string) =>
  (await contents(site, name, 'application/vnd.github.raw+json')).text();

export const listDocs = async (site: Site): Promise<string[]> => {
  const files = await (
    await contents(site, '', 'application/vnd.github+json')
  ).json();
  return (Array.isArray(files) ? files : [])
    .map((file: { name: string }) => file.name)
    .filter((name) => /\.mdx?$/.test(name))
    .map((name) => name.replace(/\.mdx?$/, ''));
};

/** `_sidebar.txt` when present, otherwise every markdown file in the folder. */
export const getSidebar = async (site: Site): Promise<string[]> => {
  try {
    const items = (await getFile(site, '_sidebar.txt'))
      .split('\n')
      .map((line) => line.trim().replace(/\.md$/, ''))
      .filter(Boolean);
    if (items.length) return items;
  } catch (error) {
    if (!(error instanceof GitHubError) || error.status !== 404) throw error;
  }
  return (await listDocs(site)).filter((name) => name !== 'index');
};
