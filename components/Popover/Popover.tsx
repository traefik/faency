import * as PopoverPrimitive from '@radix-ui/react-popover';
import React, { ElementType, forwardRef } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { popoverArrowRecipe, popoverContentRecipe } from './Popover.css';

export const Popover = PopoverPrimitive.Root;
export const PopoverPortal = PopoverPrimitive.Portal;

export type PopoverTriggerProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const PopoverTrigger = createPolymorphicPart<'button'>(PopoverPrimitive.Trigger, {
  displayName: 'PopoverTrigger',
});

export type PopoverCloseProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const PopoverClose = createPolymorphicPart<'button'>(PopoverPrimitive.Close, {
  displayName: 'PopoverClose',
});

type PopoverAnchorOwnProps = Pick<PopoverPrimitive.PopoverAnchorProps, 'virtualRef'>;

export type PopoverAnchorProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  PopoverAnchorOwnProps & CSSProps
>;

export const PopoverAnchor = createPolymorphicPart<'div', PopoverAnchorOwnProps>(
  PopoverPrimitive.Anchor,
  { displayName: 'PopoverAnchor' },
);

type PopoverContentVariants = RecipeVariantProps<typeof popoverContentRecipe>;

export type PopoverContentProps = Omit<PopoverPrimitive.PopoverContentProps, 'asChild'> &
  CSSProps &
  PopoverContentVariants & {
    hideArrow?: boolean;
    arrowCss?: CSSProps['css'];
  };

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  ({ hideArrow, arrowCss, className, css, style, children, ...rest }, ref) => {
    const [variants, props] = splitVariants(popoverContentRecipe, rest);
    const contentStyle = useInlineStyle(css, style);
    const arrowStyle = useInlineStyle(arrowCss);

    return (
      <PopoverPrimitive.Content
        ref={ref}
        sideOffset={0}
        className={cx(popoverContentRecipe(variants), className)}
        style={contentStyle}
        {...props}
      >
        {children}
        {!hideArrow && (
          <PopoverPrimitive.Arrow
            className={popoverArrowRecipe(variants)}
            style={arrowStyle}
            width={11}
            height={5}
            offset={5}
          />
        )}
      </PopoverPrimitive.Content>
    );
  },
);

PopoverContent.displayName = 'PopoverContent';
