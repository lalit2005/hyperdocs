import { useRef } from 'react';
import * as FeatherIcons from 'react-feather';
import { Accordion } from './Accordion';
import Callout from './Callout';
import Tooltip from './Tooltip';
import dynamic from 'next/dynamic';
import { RoughNotation } from 'react-rough-notation';
import Grid from './Grid';
import DocsLink from './Link';
import Loom from './Loom';
import Badge from './Badge';

const Sandpack = dynamic(
  () => import('@codesandbox/sandpack-react').then((mod) => mod.Sandpack),
  { ssr: false },
);

const DocsMDXcomponents = {
  pre: (props: any) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const ref = useRef<HTMLPreElement>(null);

    return (
      <pre ref={ref} {...props} className='relative'>
        <button
          className='absolute right-3 top-2 inline-block'
          onClick={() => copyToClipboard(ref.current?.textContent)}>
          <FeatherIcons.Clipboard className='h-6 w-6 text-gray-400 transition-all hover:scale-105 hover:text-gray-50' />
        </button>
        {props?.children}
      </pre>
    );
  },
  a: DocsLink,
  Callout: Callout,
  Tooltip: Tooltip,
  Icons: FeatherIcons,
  Accordion: Accordion,
  Sandpack: Sandpack,
  RoughNotation: RoughNotation,
  Grid: Grid,
  // Site owners could use <Head> to redirect visitors, so it is ignored.
  Head: () => null,
  Loom: Loom,
  Badge: Badge,
  CustomComponent: (props: any) => (
    <div className='not-prose'>{props?.children}</div>
  ),
};

function copyToClipboard(children: string | null | undefined): void {
  window.navigator.clipboard.writeText(children || '');
}

export default DocsMDXcomponents;
