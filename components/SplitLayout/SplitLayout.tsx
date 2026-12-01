import { assignInlineVars } from '@vanilla-extract/dynamic';
import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import type { Gap } from '@/styles/types';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { Flex } from '@/components/Flex/Flex';

import { HANDLE_WIDTH } from './SplitLayout.constants';
import { aside, asideWidth, handle, handleLine, main, root } from './SplitLayout.css';

/** Pixels, or a share of the layout such as `'25%'`. */
export type SplitLayoutWidth = number | `${number}%`;

const KEY_STEP = 16;
const DEFAULT_MIN_WIDTH: SplitLayoutWidth = '25%';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const toPx = (width: SplitLayoutWidth, layoutWidth: number) =>
  typeof width === 'number' ? width : (parseFloat(width) / 100) * layoutWidth;

const storageName = (key: string) => `split:${key}`;

const readSaved = (key: string): number | null => {
  try {
    const saved = Number(window.localStorage.getItem(storageName(key)));
    return saved > 0 ? saved : null;
  } catch {
    return null;
  }
};

const writeSaved = (key: string, width: number | null) => {
  try {
    if (width == null) window.localStorage.removeItem(storageName(key));
    else window.localStorage.setItem(storageName(key), String(width));
  } catch {
    // Storage can be unavailable (private mode, blocked); remembering is only a convenience.
  }
};

const useMaxWidth = (px: number) => {
  const query = `(max-width: ${px}px)`;
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
};

type SplitContextValue = {
  stacked: boolean;
  layoutWidth: number;
  mainMinWidth: SplitLayoutWidth;
  setMainMinWidth: (width: SplitLayoutWidth) => void;
};

const SplitContext = createContext<SplitContextValue | null>(null);

const useSplit = (component: string) => {
  const split = useContext(SplitContext);
  if (!split) throw new Error(`${component} must be used inside SplitLayout`);
  return split;
};

const stickyCss = (stacked: boolean, stickyTop?: string | number) =>
  !stacked && stickyTop != null ? { position: 'sticky', top: stickyTop } : {};

export type SplitLayoutProps = React.HTMLAttributes<HTMLDivElement> &
  CSSProps & {
    /** The panes stack at this viewport width (px) and below. */
    breakpoint?: number;
  };

export const SplitLayout = forwardRef<HTMLDivElement, SplitLayoutProps>(
  ({ breakpoint = 1024, className, css, style, children, ...props }, ref) => {
    const inlineStyle = useInlineStyle(css, style);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLDivElement | null) => {
        containerRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );

    const stacked = useMaxWidth(breakpoint);
    const [layoutWidth, setLayoutWidth] = useState(0);
    const [mainMinWidth, setMainMinWidth] = useState<SplitLayoutWidth>(DEFAULT_MIN_WIDTH);

    useIsomorphicLayoutEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      setLayoutWidth(el.clientWidth);
      const observer = new ResizeObserver(() => setLayoutWidth(el.clientWidth));
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    return (
      <SplitContext.Provider value={{ stacked, layoutWidth, mainMinWidth, setMainMinWidth }}>
        <div
          ref={setRefs}
          className={cx(root, className)}
          data-stacked={stacked ? '' : undefined}
          style={inlineStyle}
          {...props}
        >
          {children}
        </div>
      </SplitContext.Provider>
    );
  },
);

SplitLayout.displayName = 'SplitLayout';

type PaneProps = React.HTMLAttributes<HTMLDivElement> &
  CSSProps & {
    gap?: Gap;
    /** Keeps the pane in view while the page scrolls, this far from the top. Off when stacked. */
    stickyTop?: string | number;
    /** The pane never gets narrower than this while resizing. */
    minWidth?: SplitLayoutWidth;
  };

export type SplitLayoutMainProps = PaneProps;

export const SplitLayoutMain = forwardRef<HTMLDivElement, SplitLayoutMainProps>(
  ({ stickyTop, minWidth = DEFAULT_MIN_WIDTH, className, css, ...props }, ref) => {
    const { stacked, setMainMinWidth } = useSplit('SplitLayoutMain');

    useIsomorphicLayoutEffect(() => {
      setMainMinWidth(minWidth);
      return () => setMainMinWidth(DEFAULT_MIN_WIDTH);
    }, [minWidth, setMainMinWidth]);

    return (
      <Flex
        ref={ref}
        direction="column"
        className={cx(main, className)}
        css={{ ...stickyCss(stacked, stickyTop), ...css }}
        {...props}
      />
    );
  },
);

SplitLayoutMain.displayName = 'SplitLayoutMain';

export type SplitLayoutAsideProps = PaneProps & {
  /** Starting width in px. */
  defaultWidth?: number;
  /** Starting width as a share of the layout, e.g. 0.3. Overrides `defaultWidth`. */
  defaultFraction?: number;
  /** Remembers the width in localStorage under `split:<storageKey>`. */
  storageKey?: string;
  /** Accessible name of the divider. */
  resizeLabel?: string;
};

export const SplitLayoutAside = forwardRef<HTMLDivElement, SplitLayoutAsideProps>(
  (
    {
      defaultWidth = 360,
      defaultFraction,
      minWidth = DEFAULT_MIN_WIDTH,
      storageKey,
      resizeLabel = 'Resize',
      stickyTop,
      className,
      css,
      style,
      id,
      ...props
    },
    ref,
  ) => {
    const { stacked, layoutWidth, mainMinWidth } = useSplit('SplitLayoutAside');
    const generatedId = useId();
    const paneId = id ?? generatedId;

    // null means "use the default", which may depend on the measured layout width.
    const [wanted, setWanted] = useState<number | null>(() =>
      storageKey ? readSaved(storageKey) : null,
    );

    const measured = layoutWidth > 0;
    const min = Math.round(toPx(minWidth, layoutWidth));
    // The aside's own minimum wins when both minimums don't fit.
    const max = measured
      ? Math.round(Math.max(layoutWidth - HANDLE_WIDTH - toPx(mainMinWidth, layoutWidth), min))
      : null;
    const clamp = (w: number) => Math.round(Math.min(Math.max(w, min), max ?? Infinity));

    const startWidth =
      defaultFraction != null && measured ? layoutWidth * defaultFraction : defaultWidth;
    const width = clamp(wanted ?? startWidth);

    // Handlers read the latest render through this ref so they stay stable during a drag.
    const latestRef = useRef({ width, min, max, clamp, storageKey });
    latestRef.current = { width, min, max, clamp, storageKey };

    const resize = useCallback((next: number) => {
      const w = latestRef.current.clamp(next);
      setWanted(w);
      return w;
    }, []);

    const persist = useCallback((w: number | null) => {
      const key = latestRef.current.storageKey;
      if (key) writeSaved(key, w);
    }, []);

    const onPointerDown = useCallback(
      (e: React.PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const from = latestRef.current.width;
        let last = from;

        const onMove = (ev: PointerEvent) => {
          last = resize(from - (ev.clientX - startX));
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          document.body.style.userSelect = '';
          document.body.style.cursor = '';
          // A click without a drag must not replace a defaultFraction with a fixed width.
          if (last !== from) persist(last);
        };

        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'col-resize';
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      },
      [resize, persist],
    );

    const onDoubleClick = useCallback(() => {
      setWanted(null);
      persist(null);
    }, [persist]);

    const onKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        const { width: current, min: lo, max: hi } = latestRef.current;
        let next: number;
        if (e.key === 'ArrowLeft') next = current + KEY_STEP;
        else if (e.key === 'ArrowRight') next = current - KEY_STEP;
        else if (e.key === 'Home') next = lo;
        else if (e.key === 'End' && hi != null) next = hi;
        else return;
        e.preventDefault();
        persist(resize(next));
      },
      [resize, persist],
    );

    return (
      <>
        {!stacked && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={resizeLabel}
            aria-controls={paneId}
            aria-valuenow={width}
            aria-valuemin={min}
            aria-valuemax={max ?? undefined}
            tabIndex={0}
            title="Drag to resize, double-click to reset"
            className={handle}
            onPointerDown={onPointerDown}
            onDoubleClick={onDoubleClick}
            onKeyDown={onKeyDown}
          >
            <span className={handleLine} />
          </div>
        )}
        <Flex
          ref={ref}
          id={paneId}
          direction="column"
          className={cx(aside, className)}
          css={{ ...stickyCss(stacked, stickyTop), ...css }}
          // A variable, so dragging adds no `css` rules and `css` can still set the width.
          style={
            stacked ? style : { ...assignInlineVars({ [asideWidth]: `${width}px` }), ...style }
          }
          {...props}
        />
      </>
    );
  },
);

SplitLayoutAside.displayName = 'SplitLayoutAside';
