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
import type {
  FlexAlignSimplified,
  FlexDirection,
  FlexJustifySimplified,
  Gap,
} from '@/styles/types';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { flexRecipe } from './Flex.css';

interface FlexOwnProps extends CSSProps {
  direction?: FlexDirection;
  align?: FlexAlignSimplified;
  justify?: FlexJustifySimplified;
  wrap?: 'wrap' | 'noWrap' | 'wrapReverse';
  gap?: Gap;
}

export type FlexProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, FlexOwnProps>;
type FlexComponent = PolymorphicComponent<'div', FlexOwnProps>;

export const FlexComponent = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...rest }: FlexProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(flexRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = flexRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

FlexComponent.displayName = 'Flex';

export const Flex = FlexComponent as FlexComponent;
