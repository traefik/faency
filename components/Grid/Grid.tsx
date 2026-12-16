import { assignInlineVars } from '@vanilla-extract/dynamic';
import React, { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { splitVariants } from '@/styles/recipeVariants';
import type { Gap, GridAlign, GridFlow, GridJustify } from '@/styles/types';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { gridColumns, gridRecipe, gridWithColumns } from './Grid.css';

interface GridOwnProps extends CSSProps {
  align?: GridAlign;
  justify?: GridJustify;
  flow?: GridFlow;
  columns?: number | `${number}`;
  gap?: Gap;
  gapX?: Gap;
  gapY?: Gap;
}

export type GridProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, GridOwnProps>;
type GridComponent = PolymorphicComponent<'div', GridOwnProps>;

export const GridComponent = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, columns, ...rest }: GridProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(gridRecipe, rest);

    const hasColumns = columns !== undefined;
    const mergedStyles = useInlineStyle(
      css,
      hasColumns ? { ...assignInlineVars({ [gridColumns]: `${columns}` }), ...style } : style,
    );

    return (
      <Component
        ref={ref}
        className={cx(gridRecipe(variants), hasColumns && gridWithColumns, className)}
        style={mergedStyles}
        {...props}
      />
    );
  },
);

GridComponent.displayName = 'Grid';

export const Grid = GridComponent as GridComponent;
