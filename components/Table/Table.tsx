import React, { forwardRef, ReactNode, useId, useState } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { RowLink } from '@/components/RowLink/RowLink';
import { rowLinkRow, rowLinkTable } from '@/components/RowLink/RowLink.css';
import {
  handleRowClick,
  mapRowLink,
  openRowLink,
  RowLinkShortcutProps,
} from '@/components/RowLink/RowLink.utils';

import { ExpandToggle, stopEvent } from './ExpandToggle';
import { ARIA_SORT, SortButton } from './SortButton';
import {
  captionRecipe,
  collapsedCell,
  collapsedContent as collapsedContentClass,
  emptyHeaderCell,
  tableRecipe,
  tbody,
  tdRecipe,
  tfoot,
  thead,
  thRecipe,
  toggleCell,
  trRecipe,
} from './Table.css';
import { TableSortProps } from './useTableSort';

type TableRecipeVariants = RecipeVariantProps<typeof tableRecipe>;
type CaptionRecipeVariants = RecipeVariantProps<typeof captionRecipe>;
type TrRecipeVariants = RecipeVariantProps<typeof trRecipe>;
type ThRecipeVariants = RecipeVariantProps<typeof thRecipe>;
type TdRecipeVariants = RecipeVariantProps<typeof tdRecipe>;

export type TableProps = React.TableHTMLAttributes<HTMLTableElement> &
  CSSProps &
  TableRecipeVariants;

export const Table = forwardRef<HTMLTableElement, TableProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(tableRecipe, rest);

    return (
      <table
        ref={ref}
        className={cx(tableRecipe(variants), rowLinkTable, className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

Table.displayName = 'Table';

export type CaptionProps = React.HTMLAttributes<HTMLTableCaptionElement> &
  CSSProps &
  CaptionRecipeVariants;

export const Caption = forwardRef<HTMLTableCaptionElement, CaptionProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(captionRecipe, rest);

    return (
      <caption
        ref={ref}
        className={cx(captionRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

Caption.displayName = 'Caption';

export type TableSectionProps = React.HTMLAttributes<HTMLTableSectionElement> & CSSProps;

const section = (Tag: 'thead' | 'tbody' | 'tfoot', sectionClass: string, displayName: string) => {
  const Section = forwardRef<HTMLTableSectionElement, TableSectionProps>(
    ({ className, css, style, ...props }, ref) => (
      <Tag
        ref={ref}
        className={cx(sectionClass, className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    ),
  );
  Section.displayName = displayName;
  return Section;
};

export const Thead = section('thead', thead, 'Thead');
export const Tbody = section('tbody', tbody, 'Tbody');
export const Tfoot = section('tfoot', tfoot, 'Tfoot');

export type ThProps = Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> &
  CSSProps &
  ThRecipeVariants &
  TableSortProps;

export const Th = forwardRef<HTMLTableCellElement, ThProps>(
  ({ sort, onSort, className, css, style, children, ...rest }, ref) => {
    const [variants, props] = splitVariants(thRecipe, rest);

    return (
      <th
        ref={ref}
        aria-sort={sort && ARIA_SORT[sort]}
        className={cx(thRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      >
        {onSort ? (
          <SortButton sort={sort} onSort={onSort}>
            {children}
          </SortButton>
        ) : (
          children
        )}
      </th>
    );
  },
);

Th.displayName = 'Th';

export type TdProps = Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> &
  CSSProps &
  TdRecipeVariants;

export const Td = forwardRef<HTMLTableCellElement, TdProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(tdRecipe, rest);

    return (
      <td
        ref={ref}
        className={cx(tdRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

Td.displayName = 'Td';

export type TrProps = React.HTMLAttributes<HTMLTableRowElement> &
  CSSProps &
  TrRecipeVariants &
  RowLinkShortcutProps & {
    /** Content shown in a full-width row below, toggled by a button in a new first cell. */
    collapsedContent?: ReactNode;
    /** Column span of the collapsed content row; set it to the number of columns. */
    collapsedContentColSpan?: number;
    /** Accessible name of the expand button. */
    expandLabel?: string;
    /** Adds an empty first cell, to line up with rows that have an expand button. */
    emptyFirstColumn?: boolean;
    /** Styles the empty first cell as a header, for a row in `Thead`. */
    tableHead?: boolean;
  };

export const Tr = forwardRef<HTMLTableRowElement, TrProps>(
  (
    {
      collapsedContent,
      collapsedContentColSpan = 1,
      expandLabel = 'Expand row',
      emptyFirstColumn = false,
      tableHead = false,
      href,
      linkAs,
      linkCell,
      linkProps,
      linkOverlay,
      interactive,
      active,
      className,
      css,
      style,
      children,
      onClick,
      onAuxClick,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const contentId = useId();
    const inlineStyle = useInlineStyle(css, style);
    const collapsible = !!collapsedContent;

    return (
      <>
        <tr
          ref={ref}
          className={cx(
            trRecipe({ interactive: interactive ?? (href !== undefined || undefined), active }),
            rowLinkRow,
            className,
          )}
          data-collapsed={collapsible && !isOpen ? '' : undefined}
          style={inlineStyle}
          onClick={(event) => handleRowClick(event, onClick)}
          onAuxClick={(event) => {
            onAuxClick?.(event);
            openRowLink(event);
          }}
          {...props}
        >
          {emptyFirstColumn &&
            (tableHead ? <td className={cx(thRecipe(), emptyHeaderCell)} /> : <Td />)}
          {collapsible && (
            <Td className={toggleCell} onClick={stopEvent}>
              <ExpandToggle
                label={expandLabel}
                isOpen={isOpen}
                controls={contentId}
                onToggle={() => setIsOpen((open) => !open)}
              />
            </Td>
          )}
          {mapRowLink(children, { href, linkAs, linkCell, linkProps, linkOverlay }, Td, RowLink, {
            row: 'Tr',
            cell: 'Td',
          })}
        </tr>
        {collapsible && (
          <Tr>
            <Td
              id={contentId}
              colSpan={collapsedContentColSpan}
              className={collapsedCell}
              data-closed={isOpen ? undefined : ''}
            >
              <div className={collapsedContentClass}>{collapsedContent}</div>
            </Td>
          </Tr>
        )}
      </>
    );
  },
);

Tr.displayName = 'Tr';
