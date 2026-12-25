import CommonComponents from '@/components/docs/CommonComponents';
import DocsMDXcomponents from '@/components/docs/documentation/components';
import MDXRenderer from '@/components/docs/MDXRenderer';
import DocsNav from '@/components/docs/navbar';
import { Mdx } from '@/components/docs/Mdx';
import { compileMdx, MdxDocument } from '@/lib/mdx';
import { PublicSite, toPublicSite } from '@/lib/public-site';
import prisma from '@/utils/prisma';
import { formatDistanceToNow } from 'date-fns';
import { NextSeo } from 'next-seo';
import { GetStaticPaths, GetStaticProps, NextPage } from 'next';

const BlogPage: NextPage<{
  content: MdxDocument;
  site: PublicSite;
  updatedAt: number;
  ogImageUrl: string | null;
  title: string;
  description: string;
  author: string;
}> = ({ content, site, updatedAt, ogImageUrl, title, description, author }) => {
  const handle = author.replace(/^@/, '');
  return (
    <div>
      <NextSeo title={title} description={description} />
      <CommonComponents announcement={site.announcement} />
      <DocsNav
        slug={site.slug}
        links={site.navLinks}
        navbarCta={site.navbarCta}
        logo={site.name}
      />
      <main className='mx-auto mt-10 max-w-4xl p-5'>
        <h2 className='text-5xl font-extrabold'>{title}</h2>
        <p className='my-2 text-lg text-gray-600 dark:text-gray-400'>
          {description}
        </p>

        <p className='my-5 text-sm text-opacity-30'>
          Posted by:{' '}
          <a
            target='_blank'
            rel='noopener noreferrer'
            href={`https://twitter.com/${handle}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://unavatar.io/twitter/${handle}`}
              width={25}
              height={25}
              className='ml-1 mr-1 inline-block rounded-full'
              alt=''
            />
            <span className='text-blue-600 dark:text-blue-400'>
              {`@${handle}`}
            </span>
          </a>{' '}
          &bull; Last updated:{' '}
          {formatDistanceToNow(new Date(updatedAt), {
            addSuffix: true,
          })}
        </p>

        {ogImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ogImageUrl}
            alt=''
            className='mt-10 rounded-xl'
            width={1200}
            height={600}
          />
        )}
        <div className='mt-14'>
          <MDXRenderer>
            <Mdx nodes={content.nodes} components={DocsMDXcomponents} />
          </MDXRenderer>
        </div>
      </main>
    </div>
  );
};

export default BlogPage;

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const blog = await prisma.blog.findFirst({
    where: {
      slug: String(params?.blogSlug),
      published: true,
      site: { siteSlug: String(params?.slug) },
    },
    include: { site: { include: { navbarLinks: true } } },
  });
  if (!blog) return { notFound: true, revalidate: 60 };

  return {
    props: {
      content: await compileMdx(blog.content || ''),
      site: toPublicSite(blog.site),
      updatedAt: blog.updatedAt.getTime(),
      ogImageUrl: blog.ogImageUrl,
      title: blog.title,
      description: blog.description,
      author: blog.postedBy,
    },
    revalidate: 15 * 60,
  };
};

export const getStaticPaths: GetStaticPaths = () => ({
  paths: [],
  fallback: 'blocking',
});
