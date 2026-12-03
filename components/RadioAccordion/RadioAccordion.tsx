import * as AccordionPrimitive from '@radix-ui/react-accordion';
import React from 'react';

import { cx } from '@/styles/cx';

import {
  AccordionContent,
  AccordionContentProps,
  AccordionItem,
  AccordionItemProps,
  AccordionRoot,
  AccordionTriggerBase,
  AccordionTriggerBaseProps,
} from '@/components/Accordion/Accordion';
import { radioIndicator } from '@/components/Radio/Radio.css';

import {
  radioAccordionItem,
  radioAccordionRadio,
  radioAccordionTrigger,
} from './RadioAccordion.css';

export type RadioAccordionRootProps = Omit<
  Extract<React.ComponentProps<typeof AccordionRoot>, { type: 'single' }>,
  'type' | 'collapsible' | 'ref'
>;

export const RadioAccordionRoot = React.forwardRef<
  React.ElementRef<typeof AccordionRoot>,
  RadioAccordionRootProps
>((props, forwardedRef) => (
  <AccordionRoot {...props} type="single" collapsible={false} ref={forwardedRef} />
));

RadioAccordionRoot.displayName = 'RadioAccordionRoot';

export type RadioAccordionItemProps = AccordionItemProps;

export const RadioAccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionItem>,
  RadioAccordionItemProps
>(({ className, ...props }, forwardedRef) => (
  <AccordionItem {...props} className={cx(radioAccordionItem, className)} ref={forwardedRef} />
));

RadioAccordionItem.displayName = 'RadioAccordionItem';

export type RadioAccordionTriggerProps = AccordionTriggerBaseProps;

export const RadioAccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  RadioAccordionTriggerProps
>(({ children, className, ...props }, forwardedRef) => (
  <AccordionTriggerBase
    {...props}
    className={cx(radioAccordionTrigger, className)}
    ref={forwardedRef}
  >
    <div className={radioAccordionRadio} aria-hidden>
      <div className={radioIndicator} />
    </div>
    {children}
  </AccordionTriggerBase>
));

RadioAccordionTrigger.displayName = 'RadioAccordionTrigger';

export type RadioAccordionContentProps = AccordionContentProps;

export const RadioAccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionContent>,
  RadioAccordionContentProps
>((props, forwardedRef) => <AccordionContent {...props} ref={forwardedRef} />);

RadioAccordionContent.displayName = 'RadioAccordionContent';
