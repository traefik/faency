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

import { iconButtonRecipe } from './IconButton.css';

type IconButtonRecipeVariants = RecipeVariantProps<typeof iconButtonRecipe>;

interface IconButtonOwnProps extends IconButtonRecipeVariants, CSSProps {}

export type IconButtonProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  IconButtonOwnProps
>;

type IconButtonComponent = PolymorphicComponent<'button', IconButtonOwnProps>;

const IconButtonComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'button'>(
    { as, className, css, style, ...rest }: IconButtonProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'button';
    const [variants, props] = splitVariants(iconButtonRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = iconButtonRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

IconButtonComponentImpl.displayName = 'IconButton';

export const IconButton = IconButtonComponentImpl as IconButtonComponent;
