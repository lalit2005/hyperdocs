import Link from 'next/link';
import { AnchorHTMLAttributes } from 'react';
import { safeUrl } from '@/lib/safe-url';

/** Client-side navigation for internal links, a new tab for external ones. */
const SmartLink: React.FC<AnchorHTMLAttributes<HTMLAnchorElement>> = ({
  href,
  children,
  ...props
}) => {
  const url = safeUrl(href);
  if (!url) return <a {...props}>{children}</a>;
  if (url.startsWith('#')) {
    return (
      <a {...props} href={url}>
        {children}
      </a>
    );
  }
  if (url.startsWith('/') && !url.startsWith('//')) {
    return (
      <Link {...props} href={url}>
        {children}
      </Link>
    );
  }
  return (
    <a {...props} href={url} target='_blank' rel='noopener noreferrer'>
      {children}
    </a>
  );
};

export default SmartLink;
