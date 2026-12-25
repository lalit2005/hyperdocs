import { safeUrl } from '@/lib/safe-url';
import type { PublicSite } from '@/lib/public-site';

/** Shown at the top of every public page of a site. */
const CommonComponents: React.FC<{
  announcement: PublicSite['announcement'];
}> = ({ announcement }) =>
  announcement && (
    <a
      href={safeUrl(announcement.url)}
      target='_blank'
      rel='noopener noreferrer'
      className='sticky top-0 block w-full bg-blue-500 py-2 px-5 text-center text-white'>
      {announcement.text}
    </a>
  );

export default CommonComponents;
