import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { type RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { bubbleRecipe } from './Bubble.css';

type BubbleRecipeVariants = RecipeVariantProps<typeof bubbleRecipe>;

interface BubbleOwnProps extends BubbleRecipeVariants, CSSProps {}

export type BubbleProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  BubbleOwnProps
>;

type BubbleComponent = PolymorphicComponent<'div', BubbleOwnProps>;

const BubbleComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...rest }: BubbleProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(bubbleRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = bubbleRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

BubbleComponentImpl.displayName = 'Bubble';

export const Bubble = BubbleComponentImpl as BubbleComponent;
