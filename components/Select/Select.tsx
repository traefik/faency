import { CaretSortIcon, CheckIcon, Cross2Icon, MagnifyingGlassIcon } from '@radix-ui/react-icons';
import * as SelectPrimitive from '@radix-ui/react-select';
import React from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import type { RecipeVariantProps } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';
import { useIsomorphicLayoutEffect } from '@/utils/useIsomorphicLayoutEffect';

import { useFieldControl } from '@/components/Field/FieldContext';
import { IconButton } from '@/components/IconButton/IconButton';

import {
  selectContent,
  selectIcon,
  selectItemContent,
  selectItemDescriptionRecipe,
  selectItemIndicator,
  selectItemRecipe,
  selectLabelRecipe,
  selectSearchInput,
  selectSearchRecipe,
  selectSeparator,
  selectStatusRecipe,
  selectTriggerRecipe,
  selectValue,
  selectViewport,
} from './Select.css';

type SelectTriggerVariants = RecipeVariantProps<typeof selectTriggerRecipe>;
type SelectSize = NonNullable<SelectTriggerVariants['size']>;

const SelectSizeContext = React.createContext<SelectSize>('medium');

export type SelectFilter = (text: string, search: string) => boolean;

interface SelectSearchContextValue {
  search: string;
  filter: SelectFilter | false;
  loading: boolean;
  register: () => () => void;
}

const SelectSearchContext = React.createContext<SelectSearchContextValue | null>(null);
const SelectGroupSearchContext = React.createContext<(() => () => void) | null>(null);

const defaultFilter: SelectFilter = (text, search) =>
  text.toLowerCase().includes(search.trim().toLowerCase());

const getText = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getText(node.props.children);
  }
  return '';
};

const isTyping = (event: React.KeyboardEvent) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

const OPTION = '[role="option"]:not([hidden])';

type SelectRootProps = Omit<
  SelectPrimitive.SelectProps,
  'children' | 'autoComplete' | 'onValueChange'
>;

export type SelectProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  keyof SelectRootProps | 'children' | 'type' | 'onChange'
> &
  SelectRootProps &
  CSSProps & {
    onValueChange?: (value: string) => void;
    placeholder?: React.ReactNode;
    autoComplete?: string;
    size?: SelectTriggerVariants['size'];
    variant?: SelectTriggerVariants['variant'];
    state?: SelectTriggerVariants['state'];
    children?: React.ReactNode;
    /** Adds a search field to the open list, to filter the items. */
    searchable?: boolean;
    searchPlaceholder?: string;
    clearSearchLabel?: string;
    /** Called once typing pauses for `searchDelay`, and at once with an empty string when the search is cleared. */
    onSearchChange?: (search: string) => void;
    /** Milliseconds `onSearchChange` waits after the last keystroke. The field and the built-in filter don't wait. */
    searchDelay?: number;
    /** Matches an item's `textValue` or text. `false` shows every item, for a search done by the app. */
    filter?: SelectFilter | false;
    /** Shows `loadingText` instead of the items. */
    loading?: boolean;
    loadingText?: React.ReactNode;
    /** Shown when no item matches the search. */
    emptyText?: React.ReactNode;
  };

export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      open,
      defaultOpen,
      onOpenChange,
      name,
      form,
      required,
      autoComplete,
      disabled,
      dir,
      placeholder,
      size = 'medium',
      variant,
      state,
      id,
      css,
      className,
      style,
      children,
      onBlur,
      onKeyDown,
      searchable = false,
      searchPlaceholder = 'Search',
      clearSearchLabel = 'Clear search',
      onSearchChange,
      searchDelay = 300,
      filter = defaultFilter,
      loading = false,
      loadingText = 'Loading…',
      emptyText = 'No results',
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const contentRef = React.useRef<HTMLDivElement>(null);
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const clearButtonRef = React.useRef<HTMLButtonElement>(null);
    const searchFocusedRef = React.useRef(false);
    const listId = React.useId();
    const control = useFieldControl({
      id,
      disabled,
      invalid: state === 'invalid',
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
    });
    const inlineStyle = useInlineStyle(css, style);

    const [innerValue, setInnerValue] = React.useState(defaultValue ?? '');
    const [innerOpen, setInnerOpen] = React.useState(defaultOpen ?? false);
    const [search, setSearch] = React.useState('');
    const [shownCount, setShownCount] = React.useState(0);
    const [searchPending, setSearchPending] = React.useState(false);
    const reportedSearchRef = React.useRef('');
    const searchTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const onSearchChangeRef = React.useRef(onSearchChange);
    useIsomorphicLayoutEffect(() => {
      onSearchChangeRef.current = onSearchChange;
    });
    const currentValue = value ?? innerValue;
    const isOpen = open ?? innerOpen;

    React.useEffect(() => {
      if (isOpen) searchFocusedRef.current = false;
    }, [isOpen]);

    const [viewport, setViewport] = React.useState<HTMLDivElement | null>(null);
    const [scrollable, setScrollable] = React.useState(false);

    // The scrollbar already sets the list apart from the edge: a list that scrolls drops its end padding.
    useIsomorphicLayoutEffect(() => {
      if (!viewport) return undefined;
      const update = () => setScrollable(viewport.scrollHeight > viewport.clientHeight);
      update();
      const observer = new ResizeObserver(update);
      observer.observe(viewport);
      return () => observer.disconnect();
    }, [viewport]);

    React.useEffect(() => () => clearTimeout(searchTimerRef.current), []);

    const reportSearch = (next: string) => {
      setSearchPending(false);
      if (next === reportedSearchRef.current) return;
      reportedSearchRef.current = next;
      onSearchChangeRef.current?.(next);
    };

    // Typing waits for a pause before reporting the search. Clearing it is reported at once.
    const changeSearch = (next: string) => {
      setSearch(next);
      clearTimeout(searchTimerRef.current);
      if (!onSearchChange || next === '' || searchDelay <= 0) {
        reportSearch(next);
        return;
      }
      setSearchPending(true);
      searchTimerRef.current = setTimeout(() => reportSearch(next), searchDelay);
    };

    const changeValue = (next: string) => {
      if (value === undefined) setInnerValue(next);
      onValueChange?.(next);
    };

    const changeOpen = (next: boolean) => {
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next) changeSearch('');
    };

    const register = React.useCallback(() => {
      setShownCount((count) => count + 1);
      return () => setShownCount((count) => count - 1);
    }, []);

    const searchContext = React.useMemo(
      () => (searchable ? { search, filter, loading, register } : null),
      [searchable, search, filter, loading, register],
    );

    // Controlled here, so Enter in the search field can pick and close.
    const rootState = searchable
      ? { value: currentValue, onValueChange: changeValue, open: isOpen, onOpenChange: changeOpen }
      : { value, defaultValue, onValueChange, open, defaultOpen, onOpenChange };

    const focusSearch = (input: HTMLInputElement) => {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    };

    const status = loading ? loadingText : shownCount === 0 ? emptyText : null;

    return (
      <SelectSizeContext.Provider value={size}>
        <SelectSearchContext.Provider value={searchContext}>
          <SelectPrimitive.Root
            {...rootState}
            name={name}
            form={form}
            required={required}
            autoComplete={autoComplete}
            disabled={control.disabled}
            dir={dir}
          >
            <SelectPrimitive.Trigger
              ref={forwardedRef}
              id={control.id}
              aria-describedby={control['aria-describedby']}
              aria-invalid={control['aria-invalid']}
              className={cx(
                selectTriggerRecipe({
                  size,
                  variant,
                  state: control.invalid ? 'invalid' : state,
                }),
                className,
              )}
              style={inlineStyle}
              onBlur={(event) => {
                // Focus moving into the open list is not leaving the field.
                if (!contentRef.current?.contains(event.relatedTarget)) onBlur?.(event);
              }}
              onKeyDown={(event) => {
                onKeyDown?.(event);
                if (
                  !searchable ||
                  event.defaultPrevented ||
                  !isTyping(event) ||
                  event.key === ' '
                ) {
                  return;
                }
                // Instead of Radix's typeahead.
                event.preventDefault();
                changeOpen(true);
                changeSearch(event.key);
              }}
              {...props}
            >
              {/* Radix drops the className of Value. */}
              <span className={selectValue}>
                <SelectPrimitive.Value placeholder={placeholder} />
              </span>
              <SelectPrimitive.Icon className={selectIcon}>
                <CaretSortIcon />
              </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
              <SelectPrimitive.Content
                ref={contentRef}
                className={selectContent}
                position="popper"
                sideOffset={4}
                collisionPadding={8}
                // The listbox role moves to the viewport, which excludes the search field.
                {...(searchable && { role: undefined })}
                onFocusCapture={(event) => {
                  const input = searchInputRef.current;
                  if (!input || searchFocusedRef.current || event.target === input) return;
                  searchFocusedRef.current = true;
                  // Radix focuses the selected item on open. Stopped, or the item stays highlighted.
                  event.stopPropagation();
                  focusSearch(input);
                }}
                onKeyDown={(event) => {
                  const input = searchInputRef.current;
                  if (!input || event.defaultPrevented) return;

                  // Radix would also move to the hidden items.
                  if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                    event.preventDefault();
                    const options = Array.from(
                      contentRef.current?.querySelectorAll<HTMLElement>(
                        `${OPTION}:not([data-disabled])`,
                      ) ?? [],
                    );
                    const index = options.indexOf(event.target as HTMLElement);
                    const last = options.length - 1;
                    const next = {
                      ArrowDown: options[index < 0 ? 0 : Math.min(index + 1, last)],
                      ArrowUp: index < 0 ? options[last] : options[index - 1],
                      Home: options[0],
                      End: options[last],
                    }[event.key];
                    if (next) {
                      next.focus();
                      next.scrollIntoView?.({ block: 'nearest' });
                    } else if (event.key === 'ArrowUp') {
                      focusSearch(input);
                    }
                    return;
                  }

                  const onClearButton =
                    event.target === clearButtonRef.current && [' ', 'Enter'].includes(event.key);
                  if (event.target === input || onClearButton) return;
                  // Instead of Radix's typeahead.
                  if (isTyping(event) || event.key === 'Backspace') {
                    event.preventDefault();
                    focusSearch(input);
                    changeSearch(
                      event.key === 'Backspace' ? search.slice(0, -1) : search + event.key,
                    );
                  }
                }}
              >
                {searchable && (
                  <div className={selectSearchRecipe({ size })}>
                    <MagnifyingGlassIcon aria-hidden />
                    <input
                      ref={searchInputRef}
                      className={selectSearchInput}
                      value={search}
                      placeholder={searchPlaceholder}
                      aria-label={searchPlaceholder}
                      aria-controls={listId}
                      autoComplete="off"
                      onChange={(event) => changeSearch(event.target.value)}
                      onKeyDown={(event) => {
                        // Instead of Radix's typeahead.
                        if (isTyping(event) || event.key === 'Home' || event.key === 'End') {
                          event.stopPropagation();
                        } else if (event.key === 'Enter') {
                          event.preventDefault();
                          event.stopPropagation();
                          // The items the app gave are for an older search until its results come.
                          if (filter === false && (loading || searchPending)) return;
                          const first = contentRef.current?.querySelector<HTMLElement>(
                            `${OPTION}:not([data-disabled])`,
                          );
                          if (first?.dataset.value) {
                            changeValue(first.dataset.value);
                            changeOpen(false);
                          }
                        } else if (
                          event.key === 'Tab' &&
                          !event.shiftKey &&
                          clearButtonRef.current
                        ) {
                          // Radix traps Tab in the list: it reaches the clear button this way.
                          event.preventDefault();
                          event.stopPropagation();
                          clearButtonRef.current.focus();
                        }
                      }}
                    />
                    {search !== '' && (
                      <IconButton
                        ref={clearButtonRef}
                        type="button"
                        size="1"
                        aria-label={clearSearchLabel}
                        // Keeps the focus in the search field.
                        onMouseDown={(event) => event.preventDefault()}
                        onKeyDown={(event) => {
                          if (event.key !== 'Tab' || !searchInputRef.current) return;
                          event.preventDefault();
                          event.stopPropagation();
                          focusSearch(searchInputRef.current);
                        }}
                        onClick={() => {
                          changeSearch('');
                          if (searchInputRef.current) focusSearch(searchInputRef.current);
                        }}
                      >
                        <Cross2Icon aria-hidden />
                      </IconButton>
                    )}
                  </div>
                )}
                <SelectPrimitive.Viewport
                  ref={setViewport}
                  className={selectViewport}
                  data-scrollable={scrollable || undefined}
                  {...(searchable && {
                    id: listId,
                    role: 'listbox',
                    'aria-busy': loading || searchPending || undefined,
                    'aria-label': props['aria-labelledby']
                      ? undefined
                      : (props['aria-label'] ?? 'Options'),
                    'aria-labelledby': props['aria-labelledby'],
                  })}
                >
                  {children}
                </SelectPrimitive.Viewport>
                {searchable && status != null && (
                  <div role="status" className={selectStatusRecipe({ size })}>
                    {status}
                  </div>
                )}
              </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
        </SelectSearchContext.Provider>
      </SelectSizeContext.Provider>
    );
  },
);

Select.displayName = 'Select';

const useSearchVisibility = (text: string) => {
  const searchContext = React.useContext(SelectSearchContext);
  const registerInGroup = React.useContext(SelectGroupSearchContext);
  const hidden =
    searchContext !== null &&
    (searchContext.loading ||
      (searchContext.filter !== false &&
        searchContext.search.trim() !== '' &&
        !searchContext.filter(text, searchContext.search)));
  const register = searchContext?.register;

  useIsomorphicLayoutEffect(() => {
    if (!register || hidden) return undefined;
    const unregister = register();
    const unregisterInGroup = registerInGroup?.();
    return () => {
      unregister();
      unregisterInGroup?.();
    };
  }, [register, registerInGroup, hidden]);

  return hidden;
};

export type SelectItemProps = Omit<SelectPrimitive.SelectItemProps, 'asChild'> &
  CSSProps & {
    /** A second line under the item, shown in the list only. */
    description?: React.ReactNode;
  };

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ description, children, textValue, css, className, style, ...props }, forwardedRef) => {
    const size = React.useContext(SelectSizeContext);
    const inlineStyle = useInlineStyle(css, style);
    // Hidden, not removed, so Radix still shows and submits a filtered-out selected item.
    const hidden = useSearchVisibility(textValue ?? getText(children));

    return (
      <SelectPrimitive.Item
        ref={forwardedRef}
        className={cx(selectItemRecipe({ size }), className)}
        style={inlineStyle}
        textValue={textValue}
        hidden={hidden || undefined}
        data-value={props.value}
        {...props}
      >
        <span className={selectItemContent}>
          <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
          {description != null && (
            <span className={selectItemDescriptionRecipe({ size })}>{description}</span>
          )}
        </span>
        <span className={selectItemIndicator}>
          <SelectPrimitive.ItemIndicator>
            <CheckIcon />
          </SelectPrimitive.ItemIndicator>
        </span>
      </SelectPrimitive.Item>
    );
  },
);

SelectItem.displayName = 'SelectItem';

export type SelectGroupProps = Omit<SelectPrimitive.SelectGroupProps, 'asChild'> & CSSProps;

export const SelectGroup = React.forwardRef<HTMLDivElement, SelectGroupProps>(
  ({ css, style, ...props }, forwardedRef) => {
    const searchContext = React.useContext(SelectSearchContext);
    const [shownCount, setShownCount] = React.useState(0);
    const register = React.useCallback(() => {
      setShownCount((count) => count + 1);
      return () => setShownCount((count) => count - 1);
    }, []);
    const filtering =
      searchContext !== null && (searchContext.loading || searchContext.search.trim() !== '');

    return (
      <SelectGroupSearchContext.Provider value={searchContext ? register : null}>
        <SelectPrimitive.Group
          ref={forwardedRef}
          style={useInlineStyle(css, style)}
          hidden={(filtering && shownCount === 0) || undefined}
          {...props}
        />
      </SelectGroupSearchContext.Provider>
    );
  },
);

SelectGroup.displayName = 'SelectGroup';

export type SelectLabelProps = Omit<SelectPrimitive.SelectLabelProps, 'asChild'> & CSSProps;

export const SelectLabel = React.forwardRef<HTMLDivElement, SelectLabelProps>(
  ({ css, className, style, ...props }, forwardedRef) => {
    const size = React.useContext(SelectSizeContext);

    return (
      <SelectPrimitive.Label
        ref={forwardedRef}
        className={cx(selectLabelRecipe({ size }), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

SelectLabel.displayName = 'SelectLabel';

export type SelectSeparatorProps = Omit<SelectPrimitive.SelectSeparatorProps, 'asChild'> & CSSProps;

export const SelectSeparator = React.forwardRef<HTMLDivElement, SelectSeparatorProps>(
  ({ css, className, style, ...props }, forwardedRef) => {
    const searchContext = React.useContext(SelectSearchContext);
    const inlineStyle = useInlineStyle(css, style);
    if (searchContext && (searchContext.loading || searchContext.search.trim() !== '')) return null;

    return (
      <SelectPrimitive.Separator
        ref={forwardedRef}
        className={cx(selectSeparator, className)}
        style={inlineStyle}
        {...props}
      />
    );
  },
);

SelectSeparator.displayName = 'SelectSeparator';
