import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeCodeTitles from 'rehype-code-titles';
import rehypeHighlight from 'rehype-highlight';
import { safeUrl } from './safe-url';

/**
 * Site owners write this markdown, so it is untrusted. Instead of compiling MDX
 * to JavaScript and running it, we parse it to a JSON tree and only understand
 * literal attribute values. Nothing a site owner writes is ever executed.
 */
export type MdxNode =
  string | { tag: string; props: Record<string, unknown>; children: MdxNode[] };

export interface TocItem {
  id: string;
  text: string;
  depth: number;
}

export interface MdxDocument {
  nodes: MdxNode[];
  toc: TocItem[];
}

const HTML_TAGS = new Set(
  `a abbr b blockquote br button caption center cite code col colgroup dd del details
  div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img input ins kbd li
  mark ol p picture pre q s samp small source span strong sub summary sup table
  tbody td tfoot th thead tr u ul var video section article`.split(/\s+/),
);

// Attributes React would treat specially, or that could run code.
const BLOCKED_PROP =
  /^(on[a-z].*|dangerouslysetinnerhtml|innerhtml|ref|key|children|srcdoc|action|formaction|is|httpequiv|http-equiv|__proto__|constructor|prototype)$/i;
const URL_PROPS = new Set([
  'href',
  'src',
  'poster',
  'link',
  'logo',
  'url',
  'cite',
]);

const NOT_LITERAL = Symbol('not-literal');

/** Reads a JSX expression only when it is plain data, like JSON. */
const literal = (node: any): any => {
  switch (node?.type) {
    case 'Literal':
      return node.regex || typeof node.value === 'bigint'
        ? NOT_LITERAL
        : node.value;
    case 'TemplateLiteral':
      return node.expressions.length
        ? NOT_LITERAL
        : node.quasis.map((q: any) => q.value.cooked ?? '').join('');
    case 'UnaryExpression': {
      const value = literal(node.argument);
      return node.operator === '-' && typeof value === 'number'
        ? -value
        : NOT_LITERAL;
    }
    case 'ArrayExpression': {
      const values = node.elements.map(literal);
      return values.includes(NOT_LITERAL) ? NOT_LITERAL : values;
    }
    case 'ObjectExpression': {
      const result: Record<string, unknown> = {};
      for (const p of node.properties) {
        if (p.type !== 'Property' || p.computed || p.method) return NOT_LITERAL;
        const key = String(p.key.name ?? p.key.value);
        if (BLOCKED_PROP.test(key)) continue;
        const value = literal(p.value);
        if (value === NOT_LITERAL) return NOT_LITERAL;
        result[key] = value;
      }
      return result;
    }
    default:
      return NOT_LITERAL;
  }
};

const expression = (estree: any) =>
  estree?.body?.length === 1 && estree.body[0].type === 'ExpressionStatement'
    ? literal(estree.body[0].expression)
    : NOT_LITERAL;

const setProp = (
  props: Record<string, unknown>,
  name: string,
  value: unknown,
) => {
  if (BLOCKED_PROP.test(name) || value === null || value === undefined) return;
  if (name === 'class') name = 'className';
  if (name === 'style' && typeof value !== 'object') return;
  if (URL_PROPS.has(name)) {
    value = safeUrl(value);
    if (value === undefined) return;
  }
  if (/^aria[A-Z]/.test(name)) name = `aria-${name.slice(4).toLowerCase()}`;
  if (/^data[A-Z]/.test(name))
    name = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  props[name] =
    name === 'className' && Array.isArray(value) ? value.join(' ') : value;
};

const convert = (node: any): MdxNode[] => {
  switch (node.type) {
    case 'text':
      return [node.value];
    case 'mdxTextExpression':
    case 'mdxFlowExpression': {
      const value = expression(node.data?.estree);
      return typeof value === 'string' || typeof value === 'number'
        ? [String(value)]
        : [];
    }
    case 'element': {
      if (!HTML_TAGS.has(node.tagName)) return children(node);
      const props: Record<string, unknown> = {};
      for (const [name, value] of Object.entries(node.properties ?? {})) {
        setProp(props, name, value);
      }
      return [{ tag: node.tagName, props, children: children(node) }];
    }
    case 'mdxJsxFlowElement':
    case 'mdxJsxTextElement': {
      const tag: string | null = node.name;
      if (!tag) return children(node);
      if (/^[a-z]/.test(tag) && !HTML_TAGS.has(tag)) {
        // Drop code containers completely; unwrap anything merely unknown.
        return /^(script|style|iframe|object|embed)$/.test(tag)
          ? []
          : children(node);
      }
      const props: Record<string, unknown> = {};
      for (const attribute of node.attributes) {
        if (attribute.type !== 'mdxJsxAttribute') continue;
        const { value } = attribute;
        const parsed =
          value === null || value === undefined
            ? true
            : typeof value === 'string'
              ? value
              : expression(value.data?.estree);
        if (parsed !== NOT_LITERAL) setProp(props, attribute.name, parsed);
      }
      return [{ tag, props, children: children(node) }];
    }
    default:
      return []; // imports, exports, comments, raw HTML
  }
};

const children = (node: any): MdxNode[] =>
  (node.children ?? []).flatMap(convert);

const textOf = (node: MdxNode): string =>
  typeof node === 'string' ? node : node.children.map(textOf).join('');

const tableOfContents = (nodes: MdxNode[]): TocItem[] =>
  nodes.flatMap((node) => {
    if (typeof node === 'string') return [];
    const depth = /^h([2-4])$/.exec(node.tag)?.[1];
    if (depth && typeof node.props.id === 'string') {
      return [{ id: node.props.id, text: textOf(node), depth: Number(depth) }];
    }
    return tableOfContents(node.children);
  });

const JSX_NODES = [
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
  'mdxFlowExpression',
  'mdxTextExpression',
  'mdxjsEsm',
] as const;

const parse = async (source: string, mdx: boolean) => {
  const parser = unified().use(remarkParse).use(remarkGfm);
  if (mdx) parser.use(remarkMdx);
  const processor = parser
    .use(remarkRehype, { passThrough: [...JSX_NODES] as any })
    .use(rehypeSlug)
    .use(rehypeCodeTitles as any)
    .use(rehypeAutolinkHeadings, { properties: { className: ['anchor'] } })
    .use(rehypeHighlight);
  return processor.run(processor.parse(source) as any);
};

export const compileMdx = async (source: string): Promise<MdxDocument> => {
  let tree;
  try {
    tree = await parse(source, true);
  } catch {
    // Plain markdown such as `<!-- comments -->` or `a < b` is not valid MDX.
    tree = await parse(source, false);
  }
  const nodes = children(tree);
  return { nodes, toc: tableOfContents(nodes) };
};
