import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Cross1Icon } from '@radix-ui/react-icons';
import React, { ElementType, forwardRef } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { IconButton, IconButtonProps } from '@/components/IconButton/IconButton';

import { dialogCloseButton, dialogContentRecipe, dialogOverlay } from './Dialog.css';

export const Dialog = DialogPrimitive.Root;
export const DialogPortal = DialogPrimitive.Portal;

export type DialogTriggerProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const DialogTrigger = createPolymorphicPart<'button'>(DialogPrimitive.Trigger, {
  displayName: 'DialogTrigger',
});

export type DialogClosePrimitiveProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const DialogClosePrimitive = createPolymorphicPart<'button'>(DialogPrimitive.Close, {
  displayName: 'DialogClosePrimitive',
});

export type DialogTitleProps<C extends ElementType = 'h2'> = PolymorphicComponentProps<C, CSSProps>;

export const DialogTitle = createPolymorphicPart<'h2'>(DialogPrimitive.Title, {
  displayName: 'DialogTitle',
});

export type DialogDescriptionProps<C extends ElementType = 'p'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const DialogDescription = createPolymorphicPart<'p'>(DialogPrimitive.Description, {
  displayName: 'DialogDescription',
});

type DialogOverlayOwnProps = Pick<DialogPrimitive.DialogOverlayProps, 'forceMount'>;

export type DialogOverlayProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  DialogOverlayOwnProps & CSSProps
>;

export const DialogOverlay = createPolymorphicPart<'div', DialogOverlayOwnProps>(
  DialogPrimitive.Overlay,
  { displayName: 'DialogOverlay', className: dialogOverlay },
);

export type DialogCloseIconButtonProps = Omit<IconButtonProps<'button'>, 'as'>;

export const DialogCloseIconButton = forwardRef<HTMLButtonElement, DialogCloseIconButtonProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Close asChild>
      <IconButton
        ref={ref}
        aria-label="Close"
        className={cx(dialogCloseButton, className)}
        {...props}
      >
        <Cross1Icon aria-hidden />
      </IconButton>
    </DialogPrimitive.Close>
  ),
);

DialogCloseIconButton.displayName = 'DialogCloseIconButton';

type DialogContentVariants = RecipeVariantProps<typeof dialogContentRecipe>;

export type DialogContentProps = Omit<DialogPrimitive.DialogContentProps, 'asChild'> &
  CSSProps &
  DialogContentVariants & {
    closeLabel?: string;
    noCloseIcon?: boolean;
  };

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  (
    { closeLabel = 'Close', noCloseIcon = false, className, css, style, children, ...rest },
    ref,
  ) => {
    const [variants, props] = splitVariants(dialogContentRecipe, rest);

    return (
      <DialogPrimitive.Content
        ref={ref}
        className={cx(dialogContentRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      >
        {children}
        {!noCloseIcon && <DialogCloseIconButton aria-label={closeLabel} />}
      </DialogPrimitive.Content>
    );
  },
);

DialogContent.displayName = 'DialogContent';
