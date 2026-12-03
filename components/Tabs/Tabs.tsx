import * as TabsPrimitive from '@radix-ui/react-tabs';
import React, { ElementType } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { focusTriggerOnMouseDown } from './focusTriggerOnMouseDown';
import { tabsContainer, tabsContent, tabsList, tabsTrigger } from './Tabs.css';

export type TabsContainerProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
  'asChild'
> &
  CSSProps;

export const TabsContainer = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  TabsContainerProps
>(({ className, css, style, ...props }, forwardedRef) => {
  const mergedStyles = useInlineStyle(css, style);

  return (
    <TabsPrimitive.Root
      {...props}
      className={cx(tabsContainer, className)}
      style={mergedStyles}
      ref={forwardedRef}
    />
  );
});

TabsContainer.displayName = 'TabsContainer';

export type TabsListProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
  'asChild'
> &
  CSSProps;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, css, style, ...props }, forwardedRef) => {
  const mergedStyles = useInlineStyle(css, style);

  return (
    <TabsPrimitive.List
      {...props}
      className={cx(tabsList, className)}
      style={mergedStyles}
      ref={forwardedRef}
    />
  );
});

TabsList.displayName = 'TabsList';

type TabsTriggerOwnProps = Pick<TabsPrimitive.TabsTriggerProps, 'value' | 'disabled'>;

export type TabsTriggerProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  TabsTriggerOwnProps & CSSProps
>;

// Radix only sets the native `disabled`, which an `as` element other than a button ignores.
const AccessibleTabsTrigger = React.forwardRef<HTMLButtonElement, TabsPrimitive.TabsTriggerProps>(
  ({ disabled, onMouseDown, ...props }, forwardedRef) => (
    <TabsPrimitive.Trigger
      aria-disabled={disabled || undefined}
      disabled={disabled}
      {...props}
      onMouseDown={(event) => focusTriggerOnMouseDown(event, disabled, onMouseDown)}
      ref={forwardedRef}
    />
  ),
);

AccessibleTabsTrigger.displayName = 'AccessibleTabsTrigger';

export const TabsTrigger = createPolymorphicPart<'button', TabsTriggerOwnProps>(
  AccessibleTabsTrigger,
  { displayName: 'TabsTrigger', className: tabsTrigger },
);

export type TabsContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>,
  'asChild'
> &
  CSSProps;

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  TabsContentProps
>(({ className, css, style, ...props }, forwardedRef) => {
  const mergedStyles = useInlineStyle(css, style);

  return (
    <TabsPrimitive.Content
      {...props}
      className={cx(tabsContent, className)}
      style={mergedStyles}
      ref={forwardedRef}
    />
  );
});

TabsContent.displayName = 'TabsContent';
