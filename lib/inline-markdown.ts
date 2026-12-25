import snarkdown from 'snarkdown';
import { safeUrl } from './safe-url';

const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

/** Markdown to HTML for short, untrusted text: no raw HTML, no script links. */
export const inlineMarkdown = (text: string) =>
  snarkdown(text.replace(/&/g, '&amp;').replace(/</g, '&lt;')).replace(
    /(href|src)="([^"]*)"/g,
    (match, attribute, url) =>
      safeUrl(decode(url)) === undefined ? `${attribute}="#"` : match,
  );
