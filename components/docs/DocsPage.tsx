import CommonComponents from '@/components/docs/CommonComponents';
import DocsMDXcomponents from '@/components/docs/documentation/components';
import Sidebar from '@/components/docs/documentation/Sidebar';
import DocsPageNavCard from '@/components/docs/DocsPageNavCard';
import { Mdx, Toc } from '@/components/docs/Mdx';
import MDXRenderer from '@/components/docs/MDXRenderer';
import DocsNav from '@/components/docs/navbar';
import DocsLayout from '@/layouts/DocsLayout';
import { BASE_URL } from '@/lib/base-url';
import type { NextPage } from 'next';
import { NextSeo } from 'next-seo';
import type { DocsPageProps } from 'types/types';

const DocsPage: NextPage<DocsPageProps> = ({
  content,
  site,
  sidebar,
  filename,
  nextPage,
  prevPage,
}) => {
  const isIndex = filename === 'index';
  return (
    <div>
      <NextSeo
        title={site.name}
        description={site.description}
        openGraph={{
          url: `${BASE_URL}/${site.slug}/docs${isIndex ? '' : `/${filename}`}`,
          title: site.name,
          description: site.description,
          images: site.ogImageUrl
            ? [{ url: site.ogImageUrl, alt: site.name }]
            : [],
        }}
        twitter={{ cardType: 'summary_large_image' }}
      />
      <CommonComponents announcement={site.announcement} />
      <div className='sticky top-0 z-50'>
        <DocsNav
          slug={site.slug}
          links={site.navLinks}
          navbarCta={site.navbarCta}
          logo={site.name}
        />
      </div>
      <DocsLayout
        siteId={site.id}
        extraTopMargin={!!site.announcement}
        LeftSidebarContent={() => (
          <Sidebar sidebar={sidebar} slug={site.slug} filename={filename} />
        )}
        RightSidebarContent={() => <Toc items={content.toc} />}
        editUrl={site.editUrl}
        fileName={`${filename}.md`}
        footerText={site.footerText}>
        <MDXRenderer>
          <Mdx nodes={content.nodes} components={DocsMDXcomponents} />
        </MDXRenderer>
        <div className='my-10 flex flex-wrap items-center justify-between'>
          {isIndex ? (
            <span />
          ) : (
            <DocsPageNavCard
              slug={site.slug}
              pageTitle={prevPage || ''}
              pageSlug={prevPage || site.name}
              title='← Previous'
            />
          )}
          {nextPage && (
            <DocsPageNavCard
              slug={site.slug}
              pageTitle={nextPage}
              title='Next →'
            />
          )}
        </div>
      </DocsLayout>
    </div>
  );
};

export default DocsPage;
