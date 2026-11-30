import { style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

import { tokens } from '@/styles';
import {
  colorVariants,
  gradientVariants,
  noWrapVariants,
  readableSizeVariants,
  transformVariants,
  weightVariants,
} from '@/styles/textVariants.css';

const text = style({
  lineHeight: '1.5',
  margin: '0',
  fontFamily: tokens.fonts.rubik,
  fontVariantNumeric: 'tabular-nums',
  display: 'inline-block',
});

export const textRecipe = recipe({
  base: text,

  variants: {
    size: readableSizeVariants,
    weight: weightVariants,
    variant: colorVariants,
    gradient: gradientVariants,
    transform: transformVariants,
    noWrap: noWrapVariants,
  },

  defaultVariants: {
    size: '3',
    variant: 'default',
  },
});
