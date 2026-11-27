import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronRightIcon } from '@radix-ui/react-icons';
import React from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import {
  accordionChevron,
  accordionContent,
  accordionContentWrapperRecipe,
  accordionCustomIcon,
  accordionHeader,
  accordionItem,
  accordionRootRecipe,
  accordionTriggerLabelRecipe,
  accordionTriggerRecipe,
} from './Accordion.css';

type RootRecipeVariants = RecipeVariantProps<typeof accordionRootRecipe>;
type TriggerRecipeVariants = RecipeVariantProps<typeof accordionTriggerRecipe>;

export type AccordionSize = TriggerRecipeVariants['size'];
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6 | 'none';

type AccordionRootOwnProps = CSSProps & {
  elevation?: RootRecipeVariants['elevation'];
};

export type AccordionRootProps =
  | (Omit<AccordionPrimitive.AccordionSingleProps, 'asChild'> & AccordionRootOwnProps)
  | (Omit<AccordionPrimitive.AccordionMultipleProps, 'asChild'> & AccordionRootOwnProps);

export const AccordionRoot = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Root>,
  AccordionRootProps
>(({ className, css, style, ...rest }, forwardedRef) => {
  const [variants, props] = splitVariants(accordionRootRecipe, rest);
  const mergedStyles = useInlineStyle(css, style);

  return (
    <AccordionPrimitive.Root
      {...props}
      className={cx(accordionRootRecipe(variants), className)}
      style={mergedStyles}
      ref={forwardedRef}
    />
  );
});

AccordionRoot.displayName = 'AccordionRoot';

export type AccordionItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>,
  'asChild'
> &
  CSSProps;

export const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  AccordionItemProps
>(({ className, css, style, ...props }, forwardedRef) => {
  const mergedStyles = useInlineStyle(css, style);

  return (
    <AccordionPrimitive.Item
      {...props}
      className={cx(accordionItem, className)}
      style={mergedStyles}
      ref={forwardedRef}
    />
  );
});

AccordionItem.displayName = 'AccordionItem';

export type AccordionTriggerBaseProps = Omit<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>,
  'asChild'
> &
  CSSProps & {
    size?: AccordionSize;
    headingLevel?: AccordionHeadingLevel;
  };

/** The trigger in its heading, with no icon or label wrapper. Shared with RadioAccordion. */
export const AccordionTriggerBase = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerBaseProps
>(({ headingLevel = 3, className, css, style, ...rest }, forwardedRef) => {
  const [variants, props] = splitVariants(accordionTriggerRecipe, rest);
  const mergedStyles = useInlineStyle(css, style);
  const Heading = headingLevel === 'none' ? 'div' : (`h${headingLevel}` as const);

  return (
    <AccordionPrimitive.Header asChild className={accordionHeader}>
      <Heading>
        <AccordionPrimitive.Trigger
          {...props}
          className={cx(accordionTriggerRecipe(variants), className)}
          style={mergedStyles}
          ref={forwardedRef}
        />
      </Heading>
    </AccordionPrimitive.Header>
  );
});

AccordionTriggerBase.displayName = 'AccordionTriggerBase';

export type AccordionTriggerProps = AccordionTriggerBaseProps & {
  customIcon?: React.ReactNode;
  noIcon?: boolean;
};

export const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(({ children, noIcon = false, customIcon, ...props }, forwardedRef) => (
  <AccordionTriggerBase {...props} ref={forwardedRef}>
    {!noIcon &&
      (customIcon ? (
        <div className={accordionCustomIcon} aria-hidden>
          {customIcon}
        </div>
      ) : (
        <ChevronRightIcon className={accordionChevron} aria-hidden />
      ))}
    <div className={accordionTriggerLabelRecipe({ noIcon })}>{children}</div>
  </AccordionTriggerBase>
));

AccordionTrigger.displayName = 'AccordionTrigger';

export type AccordionContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>,
  'asChild'
> &
  CSSProps & {
    size?: AccordionSize;
  };

export const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  AccordionContentProps
>(({ children, className, css, style, ...rest }, forwardedRef) => {
  const [variants, props] = splitVariants(accordionContentWrapperRecipe, rest);
  const mergedStyles = useInlineStyle(css, style);

  return (
    <AccordionPrimitive.Content
      {...props}
      className={cx(accordionContent, className)}
      style={mergedStyles}
      ref={forwardedRef}
    >
      <div className={accordionContentWrapperRecipe(variants)}>{children}</div>
    </AccordionPrimitive.Content>
  );
});

AccordionContent.displayName = 'AccordionContent';
