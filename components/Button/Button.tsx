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

import { buttonRecipe } from './Button.css';

type ButtonRecipeVariants = RecipeVariantProps<typeof buttonRecipe>;

interface ButtonOwnProps extends ButtonRecipeVariants, CSSProps {}

export type ButtonProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  ButtonOwnProps
>;

type ButtonComponent = PolymorphicComponent<'button', ButtonOwnProps>;

const ButtonComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'button'>(
    { as, className, css, style, ...rest }: ButtonProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'button';
    const [variants, props] = splitVariants(buttonRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = buttonRecipe(variants);

    return (
      <Component
        ref={ref}
        className={cx(recipeClass, className)}
        style={mergedStyles}
        aria-busy={variants.state === 'waiting' || undefined}
        {...props}
      />
    );
  },
);

ButtonComponentImpl.displayName = 'Button';

export const Button = ButtonComponentImpl as ButtonComponent;
