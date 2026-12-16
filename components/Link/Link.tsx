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

import { linkRecipe } from './Link.css';

interface LinkOwnProps extends RecipeVariantProps<typeof linkRecipe>, CSSProps {}

export type LinkProps<C extends ElementType = 'a'> = PolymorphicComponentProps<C, LinkOwnProps>;

type LinkComponent = PolymorphicComponent<'a', LinkOwnProps>;

const LinkImpl = forwardPolymorphicRef(
  <C extends ElementType = 'a'>(
    { as, className, css, style, ...rest }: LinkProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'a';
    const [variants, props] = splitVariants(linkRecipe, rest);

    return (
      <Component
        ref={ref}
        className={cx(linkRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

LinkImpl.displayName = 'Link';

export const Link = LinkImpl as LinkComponent;
