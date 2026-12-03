import { Slot } from '@radix-ui/react-slot';
import React, { forwardRef } from 'react';

import { cx } from '@/styles/cx';

import { ROW_LINK_ATTRIBUTE } from './RowLink.constants';
import { rowLink } from './RowLink.css';

type RowLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  asChild?: boolean;
  /** With `false`, the link does not cover the row, and the row opens it on a click instead. */
  overlay?: boolean;
};

export const RowLink = forwardRef<HTMLAnchorElement, RowLinkProps>(
  ({ asChild, overlay = true, className, ...props }, ref) => {
    const Component = asChild ? Slot : 'a';

    return (
      <Component
        ref={ref}
        {...{ [ROW_LINK_ATTRIBUTE]: overlay ? '' : 'click' }}
        className={cx(rowLink, className)}
        {...props}
      />
    );
  },
);

RowLink.displayName = 'RowLink';
