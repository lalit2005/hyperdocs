import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { inlineMarkdown } from '../lib/inline-markdown';
import { compileMdx } from '../lib/mdx';
import { parseRepo } from '../lib/github';
import { safeUrl } from '../lib/safe-url';

const json = async (source: string) =>
  JSON.stringify((await compileMdx(source)).nodes);

test('literal component props are kept', async () => {
  const { nodes } = await compileMdx(
    '<Features1 features={[\n{"title": "A", "description": "B"},\n\n{"title": "C", "n": -2}\n]} />',
  );
  assert.deepEqual((nodes[0] as any).props, {
    features: [
      { title: 'A', description: 'B' },
      { title: 'C', n: -2 },
    ],
  });
});

test('code in markdown is dropped, never evaluated', async () => {
  (globalThis as any).pwned = false;
  const out = await json(
    [
      'import fs from "fs"',
      '',
      'export const x = (globalThis.pwned = true)',
      '',
      '{globalThis.pwned = true}',
      '',
      '<Callout type={process.env.SECRET} onClick={() => alert(1)}>hi {process.env.SECRET}</Callout>',
      '',
      '<Callout {...process.env}>there</Callout>',
      '',
      '<Callout type={`${process.env.SECRET}`}>again</Callout>',
    ].join('\n'),
  );
  assert.equal((globalThis as any).pwned, false);
  assert.doesNotMatch(out, /process|SECRET|alert|onClick|pwned/);
  assert.match(out, /hi/);
});

test('dangerous HTML and URLs are removed', async () => {
  const out = await json(
    [
      '<script>alert(1)</script>',
      '',
      '<iframe src="https://evil.example" />',
      '',
      '<img src="x" onerror="alert(1)" />',
      '',
      '<div dangerouslySetInnerHTML={{"__html": "<b>x</b>"}}>ok</div>',
      '',
      '<a href="java&#x73;cript:alert(1)">a</a> [b](javascript:alert(1))',
      '',
      '<Hero1 heading="H" link="javascript:alert(1)" />',
    ].join('\n'),
  );
  assert.doesNotMatch(out, /alert|iframe|script|__html|onerror/i);
  assert.match(out, /ok/);
});

test('markdown that is not valid MDX still renders, without raw HTML', async () => {
  const out = await json(
    '<!-- note -->\n\n# Hi\n\na < b {oops\n\n<script>alert(1)</script>',
  );
  assert.match(out, /Hi/);
  assert.match(out, /a < b/);
  assert.doesNotMatch(out, /<script|note/);
});

test('table of contents matches heading ids', async () => {
  const { toc } = await compileMdx(
    '# T\n\n## One `x`\n\n### Two\n\n```md\n## no\n```',
  );
  assert.deepEqual(toc, [
    { id: 'one-x', text: 'One x', depth: 2 },
    { id: 'two', text: 'Two', depth: 3 },
  ]);
});

test('every bundled doc parses as MDX with its components', async () => {
  for (const file of readdirSync('docs').filter((f) => f.endsWith('.md'))) {
    const { nodes } = await compileMdx(readFileSync(`docs/${file}`, 'utf8'));
    assert.ok(nodes.length, file);
  }
  const grid = await json(readFileSync('docs/components.md', 'utf8'));
  assert.match(grid, /"tag":"Grid","props":\{"items":\[/);
  assert.match(grid, /"tag":"Sandpack","props":\{.*"files"/);
});

test('safeUrl', () => {
  for (const ok of ['/a', '#a', 'https://a.b', 'mailto:a@b.c', 'docs/x', '']) {
    assert.equal(safeUrl(ok), ok);
  }
  for (const bad of [
    'javascript:x',
    ' JaVa\nscript:x',
    '\u0001javascript:x',
    'data:text/html,x',
    'vbscript:x',
    1,
  ]) {
    assert.equal(safeUrl(bad), undefined);
  }
});

test('inline markdown escapes HTML and script links', () => {
  assert.match(
    inlineMarkdown('**b** [l](https://a.b)'),
    /<strong>b<\/strong> <a href="https:\/\/a.b">l<\/a>/,
  );
  for (const bad of [
    '<img src=x onerror=alert(1)>',
    '[x](javascript:alert(1))',
    '[x](java&#115;cript:alert(1))',
    '[x](a" onmouseover="alert(1))',
    '![x](javascript:alert(1))',
  ]) {
    const html = inlineMarkdown(bad);
    assert.doesNotMatch(html, /<img src=x|="javascript|" onmouseover="/i, html);
  }
});

test('parseRepo', () => {
  const expected = { owner: 'a', repo: 'b.js' };
  for (const link of [
    'https://github.com/a/b.js',
    'https://github.com/a/b.js/',
    'https://github.com/a/b.js.git',
    'https://github.com/a/b.js/tree/main',
    'git@github.com:a/b.js.git',
  ]) {
    assert.deepEqual(parseRepo(link), expected, link);
  }
  assert.equal(parseRepo('https://evil.example/a/b'), null);
  assert.equal(parseRepo('https://github.com.evil.example/a/b'), null);
});
