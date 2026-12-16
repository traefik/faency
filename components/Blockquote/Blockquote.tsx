import { ElementType } from 'react';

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

import { blockquoteRecipe } from './Blockquote.css';

type BlockquoteRecipeVariants = RecipeVariantProps<typeof blockquoteRecipe>;

interface BlockquoteOwnProps extends BlockquoteRecipeVariants, CSSProps {}

export type BlockquoteProps<C extends ElementType = 'blockquote'> = PolymorphicComponentProps<
  C,
  BlockquoteOwnProps
>;

type BlockquoteComponent = PolymorphicComponent<'blockquote', BlockquoteOwnProps>;

const BlockquoteComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'blockquote'>(
    { as, className, css, style, ...rest }: BlockquoteProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = (as || 'blockquote') as ElementType;
    const [variants, props] = splitVariants(blockquoteRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = blockquoteRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

BlockquoteComponentImpl.displayName = 'Blockquote';

export const Blockquote = BlockquoteComponentImpl as BlockquoteComponent;
