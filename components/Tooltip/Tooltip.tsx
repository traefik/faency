import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import React, { ElementType, forwardRef } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { Text } from '@/components/Text/Text';

import { TOOLTIP_TRIGGER_ATTRIBUTE } from './Tooltip.constants';
import { tooltipArrow, tooltipContentRecipe } from './Tooltip.css';

export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipPortal = TooltipPrimitive.Portal;

export type TooltipTriggerProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

// Marked so a linked table row raises it above its link overlay.
const MarkedTrigger = forwardRef<HTMLButtonElement, TooltipPrimitive.TooltipTriggerProps>(
  (props, ref) => (
    <TooltipPrimitive.Trigger ref={ref} {...{ [TOOLTIP_TRIGGER_ATTRIBUTE]: '' }} {...props} />
  ),
);

MarkedTrigger.displayName = 'MarkedTrigger';

export const TooltipTrigger = createPolymorphicPart<'button'>(MarkedTrigger, {
  displayName: 'TooltipTrigger',
});

export type TooltipContentProps = Omit<
  TooltipPrimitive.TooltipContentProps,
  'asChild' | 'content'
> &
  CSSProps &
  RecipeVariantProps<typeof tooltipContentRecipe>;

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ className, css, style, children, ...rest }, ref) => {
    const [variants, props] = splitVariants(tooltipContentRecipe, rest);

    return (
      <TooltipPrimitive.Content
        ref={ref}
        side="top"
        align="center"
        sideOffset={5}
        className={cx(tooltipContentRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      >
        {typeof children === 'string' ? (
          <Text
            size="1"
            as="p"
            css={{ color: 'currentColor', lineHeight: variants.multiline ? '20px' : undefined }}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        <TooltipPrimitive.Arrow className={tooltipArrow} offset={5} width={11} height={5} />
      </TooltipPrimitive.Content>
    );
  },
);

TooltipContent.displayName = 'TooltipContent';

export type TooltipProps = TooltipContentProps &
  Pick<
    TooltipPrimitive.TooltipProps,
    'open' | 'defaultOpen' | 'onOpenChange' | 'delayDuration' | 'disableHoverableContent'
  > & {
    content: React.ReactNode;
    children: React.ReactNode;
  };

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      children,
      content,
      open,
      defaultOpen,
      onOpenChange,
      delayDuration = 400,
      disableHoverableContent,
      ...props
    },
    ref,
  ) => (
    <TooltipPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      delayDuration={delayDuration}
      disableHoverableContent={disableHoverableContent}
    >
      <MarkedTrigger asChild>{children}</MarkedTrigger>
      <TooltipPrimitive.Portal>
        <TooltipContent ref={ref} {...props}>
          {content}
        </TooltipContent>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  ),
);

Tooltip.displayName = 'Tooltip';
