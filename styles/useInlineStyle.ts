import { assignInlineVars } from '@vanilla-extract/dynamic';
import type React from 'react';

import { CSSProps, processCSSProp } from './cssProps';
import { useFaencyTheme } from './themeContext';

export const useInlineStyle = (css: CSSProps['css'], style?: React.CSSProperties) => {
  const { colors } = useFaencyTheme();
  const { style: cssStyles, vars } = processCSSProp(css, colors);
  return { ...cssStyles, ...style, ...assignInlineVars(vars) };
};
