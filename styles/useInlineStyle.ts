import type React from 'react';
import { useInsertionEffect } from 'react';

import { warnOnce } from '@/utils/warnOnce';

import { CSSProps } from './cssProps';
import { CssRule, insertCssRule, needsCssRule, toCssRule, toInlineStyle } from './cssRule';
import { FaencyStyle, UnknownTokenHandler } from './styleRule';

const warnUnknownToken: UnknownTokenHandler = (token, property) =>
  warnOnce(`css prop: unknown token "${token}" in "${property}".`);

const withoutNested = (css: FaencyStyle): FaencyStyle =>
  Object.fromEntries(
    Object.entries(css).filter(
      ([key, value]) => !/^[&@:]/.test(key) && (key === 'vars' || typeof value !== 'object'),
    ),
  );

const toInline = (css: FaencyStyle): React.CSSProperties => {
  try {
    return toInlineStyle(css, warnUnknownToken);
  } catch (error) {
    warnOnce(`css prop: ${(error as Error).message}`);
    if (!('vars' in css)) return {};
    // Only `vars` can throw here: keep the other properties.
    return toInline(Object.fromEntries(Object.entries(css).filter(([key]) => key !== 'vars')));
  }
};

const resolveCss = (css: CSSProps['css']): { rule?: CssRule; inline?: React.CSSProperties } => {
  if (!css) return {};
  if (!needsCssRule(css)) return { inline: toInline(css as FaencyStyle) };
  try {
    return { rule: toCssRule(css as FaencyStyle, warnUnknownToken) };
  } catch (error) {
    warnOnce(`css prop: ${(error as Error).message}`);
    return { inline: toInline(withoutNested(css as FaencyStyle)) };
  }
};

export const useInlineStyle = (css: CSSProps['css'], style?: React.CSSProperties) => {
  const { rule, inline } = resolveCss(css);

  useInsertionEffect(() => {
    if (rule) insertCssRule(rule);
  }, [rule]);

  if (rule) {
    return { [rule.marker]: '1', ...style } as React.CSSProperties;
  }
  return { ...inline, ...style };
};
