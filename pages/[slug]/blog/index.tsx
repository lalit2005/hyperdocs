import CommonComponents from '@/components/docs/CommonComponents';
import DocsNav from '@/components/docs/navbar';
import Empty from '@/components/Empty';
import { CustomLink } from '@/components/ui/Link';
import { Heading1 } from '@/components/ui/Typography';
import prisma from '@/utils/prisma';
import { PublicSite, toPublicSite } from '@/lib/public-site';
import type { Blog } from '@prisma/client';
import { GetStaticPaths, GetStaticProps, NextPage } from 'next';

const BlogsPage: NextPage<{
  blogs: Pick<Blog, 'id' | 'slug' | 'title' | 'description'>[];
  site: PublicSite;
}> = ({ blogs, site }) => {
  const { slug } = site;
  return (
    <div>
      <CommonComponents announcement={site.announcement} />
      <DocsNav
        slug={slug}
        links={site.navLinks}
        navbarCta={site.navbarCta}
        logo={site.name}
      />
      <main className='mx-auto mt-10 max-w-3xl p-5'>
        <Heading1 className='my-10'>Blog</Heading1>
        {blogs?.map((blog) => {
          return (
            <CustomLink
              key={blog.id}
              href={`/${slug}/blog/${blog.slug}`}
              noInvert
              className='my-3 border !p-5 transition-all duration-75 hover:scale-[1.02]'>
              <h2 className='text-2xl font-bold'>{blog.title}</h2>
              <p className='my-2 text-gray-600 dark:text-gray-400'>
                {blog.description}
              </p>
            </CustomLink>
          );
        })}
        {blogs.length === 0 && (
          <>
            <Empty />
            <p className='mt-5 text-center text-gray-600 dark:text-gray-400'>
              No blogs yet.
            </p>
          </>
        )}
      </main>
    </div>
  );
};

export default BlogsPage;

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const site = await prisma.site.findUnique({
    where: { siteSlug: String(params?.slug) },
    include: {
      navbarLinks: true,
      blogs: {
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        select: { id: true, slug: true, title: true, description: true },
      },
    },
  });
  if (!site) return { notFound: true, revalidate: 60 };

  return {
    props: { blogs: site.blogs, site: toPublicSite(site) },
    revalidate: 15 * 60,
  };
};

export const getStaticPaths: GetStaticPaths = () => ({
  paths: [],
  fallback: 'blocking',
});
