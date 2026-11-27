import * as DialogPrimitive from '@radix-ui/react-dialog';
import React, { forwardRef } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { DialogCloseIconButton } from '@/components/Dialog/Dialog';
import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden';

import { sidePanelContentRecipe, sidePanelOverlay } from './SidePanel.css';

type SidePanelContentVariants = RecipeVariantProps<typeof sidePanelContentRecipe>;

export type SidePanelProps = Omit<DialogPrimitive.DialogContentProps, 'asChild'> &
  CSSProps &
  SidePanelContentVariants & {
    description?: string;
    noOverlay?: boolean;
    noCloseIcon?: boolean;
    closeLabel?: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange(open: boolean): void;
  };

export const SidePanel = forwardRef<HTMLDivElement, SidePanelProps>(
  (
    {
      description,
      noOverlay = false,
      noCloseIcon = false,
      closeLabel = 'Close',
      open,
      defaultOpen = false,
      onOpenChange,
      className,
      css,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const [variants, props] = splitVariants(sidePanelContentRecipe, rest);

    return (
      <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
        <DialogPrimitive.Portal>
          {!noOverlay && <DialogPrimitive.Overlay className={sidePanelOverlay} />}
          <DialogPrimitive.Content
            ref={ref}
            className={cx(sidePanelContentRecipe(variants), className)}
            style={useInlineStyle(css, style)}
            {...props}
          >
            {description ? (
              <VisuallyHidden as={DialogPrimitive.Description}>{description}</VisuallyHidden>
            ) : null}
            {children}
            {!noCloseIcon && <DialogCloseIconButton aria-label={closeLabel} />}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  },
);

SidePanel.displayName = 'SidePanel';
