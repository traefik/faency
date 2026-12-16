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

import { cardRecipe, interactiveCardRecipe } from './Card.css';

type CardRecipeVariants = RecipeVariantProps<typeof cardRecipe>;

interface CardOwnProps extends CSSProps {
  elevation?: CardRecipeVariants['elevation'];
  variant?: CardRecipeVariants['variant'];
  active?: CardRecipeVariants['active'];
  interactive?: boolean;
}

export type CardProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, CardOwnProps>;

type CardComponent = PolymorphicComponent<'div', CardOwnProps>;

const CardComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, interactive, ...rest }: CardProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || (interactive ? 'button' : 'div');
    const [variants, props] = splitVariants(cardRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    const recipe = interactive ? interactiveCardRecipe : cardRecipe;
    const recipeClass = recipe(variants);

    const additionalProps = interactive && !as ? { tabIndex: 0 } : {};

    return (
      <Component
        ref={ref}
        className={cx(recipeClass, className)}
        style={mergedStyles}
        {...additionalProps}
        {...props}
      />
    );
  },
);

CardComponentImpl.displayName = 'Card';

export const Card = CardComponentImpl as CardComponent;
