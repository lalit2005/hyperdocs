/** Returns the URL if it is relative, http(s) or mailto; otherwise undefined. */
export const safeUrl = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  // Browsers ignore control characters and whitespace when reading the scheme.
  const compact = value.replace(/[\u0000-\u0020\u007f-\u009f]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1].toLowerCase();
  if (scheme && !['http', 'https', 'mailto'].includes(scheme)) return undefined;
  return value.trim();
};
