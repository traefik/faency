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

import { textRecipe } from './Text.css';

type TextRecipeVariants = RecipeVariantProps<typeof textRecipe>;

interface TextOwnProps extends TextRecipeVariants, CSSProps {}

export type TextProps<C extends ElementType = 'span'> = PolymorphicComponentProps<C, TextOwnProps>;

type TextComponent = PolymorphicComponent<'span', TextOwnProps>;

const TextComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'span'>(
    { as, className, css, style, ...rest }: TextProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'span';
    const [variants, props] = splitVariants(textRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = textRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

TextComponentImpl.displayName = 'Text';

export const Text = TextComponentImpl as TextComponent;
