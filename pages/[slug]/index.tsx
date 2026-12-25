import CommonComponents from '@/components/docs/CommonComponents';
import HomepageMDXcomponents from '@/components/docs/homepage/components';
import { Mdx } from '@/components/docs/Mdx';
import DocsNav from '@/components/docs/navbar';
import { compileMdx, MdxDocument } from '@/lib/mdx';
import { PublicSite, toPublicSite } from '@/lib/public-site';
import prisma from '@/utils/prisma';
import type { GetStaticPaths, GetStaticProps, NextPage } from 'next';
import { NextSeo } from 'next-seo';

const Index: NextPage<{ content: MdxDocument; site: PublicSite }> = ({
  content,
  site,
}) => (
  <div>
    <NextSeo title={site.name} description={site.description} />
    <div className='sticky top-0'>
      <CommonComponents announcement={site.announcement} />
      <DocsNav
        slug={site.slug}
        links={site.navLinks}
        navbarCta={site.navbarCta}
        logo={site.name}
      />
    </div>
    <Mdx nodes={content.nodes} components={HomepageMDXcomponents} />
  </div>
);

export default Index;

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const site = await prisma.site.findUnique({
    where: { siteSlug: String(params?.slug) },
    include: { navbarLinks: true },
  });
  if (!site) return { notFound: true, revalidate: 60 };

  return {
    props: {
      content: await compileMdx(site.homePage || ''),
      site: toPublicSite(site),
    },
    revalidate: 15 * 60,
  };
};

export const getStaticPaths: GetStaticPaths = () => ({
  paths: [],
  fallback: 'blocking',
});
