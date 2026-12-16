import React, { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { containerRecipe } from './Container.css';

interface ContainerOwnProps extends RecipeVariantProps<typeof containerRecipe>, CSSProps {}

export type ContainerProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  ContainerOwnProps
>;
type ContainerComponent = PolymorphicComponent<'div', ContainerOwnProps>;

export const ContainerComponent = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...rest }: ContainerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(containerRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = containerRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

ContainerComponent.displayName = 'Container';

export const Container = ContainerComponent as ContainerComponent;
