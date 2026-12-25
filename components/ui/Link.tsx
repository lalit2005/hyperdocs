import clsx from 'clsx';
import { AnchorHTMLAttributes } from 'react';
import SmartLink from './SmartLink';

export const CustomLink: React.FC<
  AnchorHTMLAttributes<HTMLAnchorElement> & { noInvert?: boolean }
> = ({ noInvert = false, ...props }) => (
  <SmartLink
    {...props}
    className={clsx(
      'text-invert m-px block rounded border border-black px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-white',
      noInvert === true &&
        'text-no-invert border !border-gray-300 hover:bg-gray-100 dark:!border-gray-700 dark:hover:bg-gray-800',
      props?.className,
    )}
  />
);
