import DocsMDXcomponents from '@/components/docs/documentation/components';
import MDXRenderer from '@/components/docs/MDXRenderer';
import { Button } from '@/components/ui/Button';
import { Heading1, Markdown, TextSmall } from '@/components/ui/Typography';
import clsx from 'clsx';
import { Mdx } from '@/components/docs/Mdx';
import type { MdxNode } from '@/lib/mdx';
import { gradient } from '@/components/gradient';
import { useState } from 'react';
import ReactTextareaAutosize from 'react-textarea-autosize';
import { ArrowDown } from 'react-feather';
import HomepageMDXComponents from '@/components/docs/homepage/components';

const Playground = () => {
  const [mdxString, setMdxString] = useState('');
  const [nodes, setNodes] = useState<MdxNode[]>([]);

  return (
    <div className='mx-auto max-w-4xl'>
      <Heading1 className={clsx(gradient, 'my-10 from-blue-400 to-green-400')}>
        Hyperdocs mdx preview
      </Heading1>
      <TextSmall className='my-10'>
        <Markdown
          text='Paste and check out bits of code here to see if the markdown has no
        syntax errors. You can also test out [homepage](/hyperdocs/docs/homepage) components here!'
        />
      </TextSmall>
      <ReactTextareaAutosize
        minRows={20}
        className='w-full border-none bg-white font-mono focus:outline-none dark:bg-black'
        placeholder='Enter your markdown(mdx) here'
        value={mdxString}
        onChange={(e) => setMdxString(e.target.value)}
      />
      <Button
        onClick={async () => {
          // Loaded on demand: the markdown parser is large.
          const { compileMdx } = await import('@/lib/mdx');
          setNodes((await compileMdx(mdxString)).nodes);
        }}>
        Preview{' '}
        <ArrowDown className='relative -top-[2px] inline-block' size={20} />
      </Button>
      <hr className='my-10' />
      <div>
        <MDXRenderer>
          <Mdx
            nodes={nodes}
            components={{ ...DocsMDXcomponents, ...HomepageMDXComponents }}
          />
        </MDXRenderer>
      </div>
    </div>
  );
};

export default Playground;
