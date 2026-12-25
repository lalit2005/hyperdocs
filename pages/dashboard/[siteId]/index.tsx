import { BASE_URL } from '@/lib/base-url';
import { CustomLink } from '@/components/ui/Link';
import { Markdown, TextSmall } from '@/components/ui/Typography';
import DashboardLayout from '@/layouts/DashboardLayout';
import { Feedback, NavbarLink, Site } from '@prisma/client';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/router';
import useSWR from 'swr';
import Badge from '@/components/docs/documentation/Badge';

const Index = () => {
  const router = useRouter();
  const siteId = router.query.siteId as string;

  const { data } = useSWR<
    Site & {
      navbarLinks: NavbarLink[];
      feedbacks: Feedback[];
    }
  >(`/api/get/site/?siteId=${siteId}`);

  const { data: repoData } = useSWR<string[]>(
    data && `/api/get/docs-files?siteId=${data.id}`,
  );

  return (
    <DashboardLayout
      siteName={data?.siteName}
      active='overview'
      title='Overview'
      subtitle={`A brief overview and status of **${
        data?.siteName || '...'
      }**`}>
      <div>
        <CustomLink
          className='my-2 mr-2 block sm:my-auto sm:inline'
          href={`/${data?.siteSlug}`}
          target='_blank'
          noInvert
          rel='noopener noreferrer'>
          Visit site
        </CustomLink>
        <CustomLink
          className='my-2 mr-2 block sm:my-auto sm:inline'
          noInvert
          href={`https://pagespeed.web.dev/report/?url=${encodeURIComponent(`${BASE_URL}/${data?.siteSlug}`)}`}
          target='_blank'
          rel='noopener noreferrer'>
          View Lighthouse score
        </CustomLink>
        <CustomLink
          className='my-2 block sm:my-auto sm:inline'
          noInvert
          href={data?.repoLink}
          target='_blank'
          rel='noopener noreferrer'>
          View repository on GitHub
        </CustomLink>
      </div>
      <div className='mt-10'>
        {repoData?.length === 0 && (
          <div className='my-5'>
            <Badge color='red'>
              No docs found. Please make sure you have a folder named{' '}
              <code>`docs`</code> in your repository. More info{' '}
              <a
                href='/hyperdocs/docs/getting-started'
                target='_blank'
                className='underline'
                rel='noopener noreferrer'>
                here
              </a>
            </Badge>
          </div>
        )}

        {/* if everything is fine, show a success message */}
        {!!repoData?.length && (
          <div className='my-5'>
            <Badge color='green'>
              All good!! {data?.siteName} seems to have no problem!
            </Badge>
          </div>
        )}

        <TextSmall>
          <Markdown
            text={`Site was last updated **${
              (data?.updatedAt &&
                formatDistanceToNow(new Date(data?.updatedAt), {
                  addSuffix: true,
                })) ||
              '...'
            }**`}
          />
        </TextSmall>
      </div>
    </DashboardLayout>
  );
};

export default Index;
