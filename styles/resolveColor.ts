import { warnOnce } from '@/utils/warnOnce';

import { tokens } from './tokens.css';

/**
 * Resolves `$name` to the token (a CSS variable, so overrides apply), then to the theme color.
 * Anything else is returned as is; an unknown name also logs a warning.
 */
export const resolveColor = (value: string, colors?: Record<string, unknown>): string => {
  if (!value.startsWith('$')) return value;

  const name = value.slice(1);
  const tokenColors: unknown = tokens.colors;
  const token =
    typeof tokenColors === 'object' && tokenColors !== null
      ? (tokenColors as Record<string, unknown>)[name]
      : undefined;
  if (typeof token === 'string') return token;

  const color = colors?.[name];
  if (typeof color === 'string') return color;
  warnOnce(`Faency: unknown color token "${value}".`);
  return value;
};
