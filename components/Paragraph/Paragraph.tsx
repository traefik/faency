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

import { paragraphRecipe } from './Paragraph.css';

type ParagraphRecipeVariants = RecipeVariantProps<typeof paragraphRecipe>;

interface ParagraphOwnProps extends ParagraphRecipeVariants, CSSProps {}

export type ParagraphProps<C extends ElementType = 'p'> = PolymorphicComponentProps<
  C,
  ParagraphOwnProps
>;

type ParagraphComponent = PolymorphicComponent<'p', ParagraphOwnProps>;

const ParagraphComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'p'>(
    { as, className, css, style, ...rest }: ParagraphProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'p';
    const [variants, props] = splitVariants(paragraphRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = paragraphRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

ParagraphComponentImpl.displayName = 'Paragraph';

export const Paragraph = ParagraphComponentImpl as ParagraphComponent;
