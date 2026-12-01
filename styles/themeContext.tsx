import { Provider as TooltipProvider } from '@radix-ui/react-tooltip';
import React, { createContext, useContext, useMemo, useState, useSyncExternalStore } from 'react';

import { darkColors, lightColors } from '@/colors';
import { useIsomorphicLayoutEffect } from '@/utils/useIsomorphicLayoutEffect';

import { PrimaryColor, themes } from './themes.css';

export type ThemeMode = 'light' | 'dark' | 'system';
export type { PrimaryColor };

export interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  primaryColor: PrimaryColor;
  colors: typeof lightColors | typeof darkColors;
  setMode: (mode: ThemeMode) => void;
  setPrimaryColor: (color: PrimaryColor) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export interface FaencyProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeMode;
  primaryColor?: PrimaryColor;
  forcedTheme?: 'light' | 'dark';
}

const darkQuery = '(prefers-color-scheme: dark)';

// jsdom has no `matchMedia`.
const hasMatchMedia = () => typeof window.matchMedia === 'function';

const subscribeToSystemTheme = (onChange: () => void) => {
  if (!hasMatchMedia()) return () => {};
  const mediaQuery = window.matchMedia(darkQuery);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
};

const getSystemTheme = (): 'light' | 'dark' =>
  hasMatchMedia() && window.matchMedia(darkQuery).matches ? 'dark' : 'light';

const getServerSystemTheme = (): 'light' | 'dark' => 'light';

export function FaencyProvider({
  children,
  defaultTheme = 'system',
  primaryColor = 'blue',
  forcedTheme,
}: FaencyProviderProps) {
  const [mode, setMode] = useState<ThemeMode>(defaultTheme);
  const [currentPrimaryColor, setCurrentPrimaryColor] = useState<PrimaryColor>(primaryColor);
  const [syncedPrimaryColor, setSyncedPrimaryColor] = useState<PrimaryColor>(primaryColor);
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    getServerSystemTheme,
  );

  // A new `primaryColor` prop overrides the color picked with `setPrimaryColor`.
  if (primaryColor !== syncedPrimaryColor) {
    setSyncedPrimaryColor(primaryColor);
    setCurrentPrimaryColor(primaryColor);
  }

  const resolvedTheme: 'light' | 'dark' = forcedTheme || (mode === 'system' ? systemTheme : mode);

  const colors = useMemo(() => {
    const isDark = resolvedTheme === 'dark';
    const baseColors = isDark ? darkColors : lightColors;

    return {
      ...baseColors,
      primary: baseColors[`${currentPrimaryColor}9`],
      contentBg: baseColors['00dp'],
      hiContrast: isDark ? 'white' : lightColors.deepBlue11,
      loContrast: isDark ? darkColors.deepBlue2 : 'white',
      focusOutline: 'hsl(216, 100%, 64%)',
      divider: isDark ? 'hsl(209, 29%, 19%)' : 'hsl(207, 10%, 82%)',
    };
  }, [resolvedTheme, currentPrimaryColor]);

  // Layout effect: the theme class must be on <body> before paint.
  useIsomorphicLayoutEffect(() => {
    const themeClass = themes[resolvedTheme][currentPrimaryColor];

    Object.values(themes.light).forEach((cls) => document.body.classList.remove(cls));
    Object.values(themes.dark).forEach((cls) => document.body.classList.remove(cls));

    document.body.classList.add(themeClass);

    return () => {
      document.body.classList.remove(themeClass);
    };
  }, [resolvedTheme, currentPrimaryColor]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      primaryColor: currentPrimaryColor,
      colors,
      setMode,
      setPrimaryColor: setCurrentPrimaryColor,
    }),
    [mode, resolvedTheme, currentPrimaryColor, colors],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeContext.Provider>
  );
}

export function useFaencyTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useFaencyTheme must be used within a FaencyProvider');
  }
  return context;
}
