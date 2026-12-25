import { createElement, Fragment, ReactNode } from 'react';
import type { MdxNode, TocItem } from '@/lib/mdx';

const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'source', 'col']);

const own = (object: any, key: string) =>
  object && Object.prototype.hasOwnProperty.call(object, key)
    ? object[key]
    : undefined;

const render = (
  node: MdxNode,
  key: number,
  components: Record<string, any>,
): ReactNode => {
  if (typeof node === 'string') return node;
  // "Icons.Zap" looks up Zap inside the Icons entry.
  const component = node.tag
    .split('.')
    .reduce<any>((scope, part) => own(scope, part), components);
  const type = component ?? (/^[a-z]/.test(node.tag) ? node.tag : Fragment);
  const props = type === Fragment ? { key } : { ...node.props, key };
  if (VOID_TAGS.has(node.tag)) return createElement(type, props);
  return createElement(
    type,
    props,
    ...node.children.map((child, i) => render(child, i, components)),
  );
};

export const Mdx: React.FC<{
  nodes: MdxNode[];
  components: Record<string, any>;
}> = ({ nodes, components }) => (
  <>{nodes.map((node, i) => render(node, i, components))}</>
);

export const Toc: React.FC<{ items: TocItem[] }> = ({ items }) => (
  <div className='prose-sm dark:prose-invert'>
    <p className='mb-5 text-sm font-semibold'>On this page</p>
    <ul className='space-y-2'>
      {items.map((item) => (
        <li key={item.id} style={{ marginLeft: (item.depth - 2) * 12 }}>
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ul>
  </div>
);
