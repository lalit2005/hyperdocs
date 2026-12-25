export const BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export const BASE_HOST = BASE_URL.replace(/^https?:\/\//, '');
