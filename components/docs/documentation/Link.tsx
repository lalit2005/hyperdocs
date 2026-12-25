import SmartLink from '@/components/ui/SmartLink';
import clsx from 'clsx';
import { AnchorHTMLAttributes } from 'react';

const DocsLink: React.FC<AnchorHTMLAttributes<HTMLAnchorElement>> = (props) => (
  <SmartLink
    {...props}
    className={clsx(
      'text-blue-500 hover:text-blue-600 hover:underline dark:hover:text-blue-500',
      props.className,
    )}
  />
);

export default DocsLink;
