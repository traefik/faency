import { style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

import { elevationVariants } from './elevationVariants';

const elevationBase = style({
  display: 'inline-block',
});

export const elevationRecipe = recipe({
  base: elevationBase,

  variants: {
    variant: elevationVariants,
  },

  defaultVariants: {
    variant: 1,
  },
});
