import { assignInlineVars } from '@vanilla-extract/dynamic';
import type React from 'react';
import { useInsertionEffect } from 'react';

import { warnOnce } from '@/utils/warnOnce';

import { CSSProps, processCSSProp } from './cssProps';
import { CssRule, insertCssRule, needsCssRule, toCssRule } from './cssRule';
import { FaencyStyle } from './styleRule';
import { useFaencyTheme } from './themeContext';

const getCssRule = (css: CSSProps['css']): CssRule | undefined => {
  if (!css || !needsCssRule(css)) return undefined;
  try {
    return toCssRule(css as FaencyStyle);
  } catch (error) {
    warnOnce(`css prop: ${(error as Error).message}`);
    return undefined;
  }
};

export const useInlineStyle = (css: CSSProps['css'], style?: React.CSSProperties) => {
  const { colors } = useFaencyTheme();
  const rule = getCssRule(css);

  useInsertionEffect(() => {
    if (rule) insertCssRule(rule);
  }, [rule]);

  if (rule) {
    return { [rule.marker]: '1', ...style } as React.CSSProperties;
  }
  const { style: cssStyles, vars } = processCSSProp(css, colors);
  return { ...cssStyles, ...style, ...assignInlineVars(vars) };
};
