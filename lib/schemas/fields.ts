import { z } from 'zod';
import { parseRepo } from '@/lib/github';
import { safeUrl } from '@/lib/safe-url';

// Top-level routes of this app, which a site slug would be hidden behind.
const RESERVED = new Set([
  'api',
  'blog',
  'dashboard',
  'docs',
  'login',
  'new',
  'playground',
  'showcase',
  'signup',
  'support',
]);

const isSafe = (value: string) => safeUrl(value) !== undefined;

export const slug = z
  .string()
  .trim()
  .min(1, 'Please enter a slug')
  .max(60, 'That slug is too long')
  .regex(/^[a-z0-9-]+$/, 'Use only lowercase letters, numbers and dashes')
  .refine((value) => !RESERVED.has(value), 'That slug is reserved');

export const repoLink = z
  .string()
  .trim()
  .max(300)
  .refine((value) => parseRepo(value), 'Please enter a valid GitHub repo URL');

export const link = z
  .string()
  .trim()
  .min(1, 'Please enter a link')
  .max(1000)
  .refine(isSafe, 'Please enter a valid link');

export const optionalLink = z
  .string()
  .trim()
  .max(1000)
  .refine(isSafe, 'Please enter a valid link')
  .nullish();

/** Values stored as "text|||url". */
export const textAndLink = z
  .string()
  .max(1500)
  .refine(
    (value) => isSafe(value.split('|||')[1] ?? ''),
    'Please enter a valid link',
  )
  .nullish();

export const text = (max: number, min = 0) =>
  z
    .string()
    .min(min, 'Please fill in every field')
    .max(max, 'That is too long');

export const LONG = 200_000;
