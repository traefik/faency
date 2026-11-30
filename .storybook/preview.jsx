import { DocsContainer } from '@storybook/addon-docs/blocks';
import { DARK_MODE_EVENT_NAME } from '@vueless/storybook-dark-mode';
import React from 'react';
import { addons } from 'storybook/preview-api';
import { themes } from 'storybook/theming';

import { FaencyProvider } from '../styles/themeContext';
import { themes as faencyThemes } from '../styles/themes.css';
import { tokens } from '../styles/tokens.css';

const channel = addons.getChannel();

/**
 * Initialize theme preference from localStorage or system preference
 * @returns {boolean} true if dark mode should be active
 */
const getInitialThemePreference = () => {
  if (typeof window === 'undefined') return false;

  // Check stored preference
  const stored = localStorage.getItem('sb-addon-themes-3');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.current) {
        return parsed.current === 'dark';
      }
    } catch (error) {
      console.warn('Failed to parse Storybook theme preference:', error);
    }
  }

  // Fallback to system preference only if no stored value or parse error
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

// Set the theme class before the first story renders, to avoid a flash.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const initialTheme = getInitialThemePreference() ? 'dark' : 'light';
  const themeClass = faencyThemes[initialTheme]['blue'];

  function applyInitialTheme() {
    Object.values(faencyThemes.light).forEach((cls) => document.body.classList.remove(cls));
    Object.values(faencyThemes.dark).forEach((cls) => document.body.classList.remove(cls));

    document.body.classList.add(themeClass);
    document.body.style.backgroundColor = tokens.colors.contentBg;
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
    document.documentElement.classList.toggle('light', initialTheme === 'light');
  }

  if (document.body) {
    applyInitialTheme();
  } else {
    document.addEventListener('DOMContentLoaded', applyInitialTheme);
  }
}

export const parameters = {
  options: {
    storySort: {
      order: ['Introduction', 'Theme System', ['Colors']],
    },
  },
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/,
    },
  },
  darkMode: {
    stylePreview: true,
    // The addon caches both themes in localStorage; passing them refreshes a copy saved by an older Storybook.
    dark: themes.dark,
    light: themes.light,
  },
  docs: {
    container: (context) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const [isDark, setDark] = React.useState(getInitialThemePreference);

      // eslint-disable-next-line react-hooks/rules-of-hooks
      React.useEffect(() => {
        channel.on(DARK_MODE_EVENT_NAME, setDark);
        return () => channel.removeListener(DARK_MODE_EVENT_NAME, setDark);
      }, [setDark]);

      const props = {
        ...context,
        theme: isDark ? themes.dark : themes.light,
      };

      return React.createElement(DocsContainer, props);
    },
  },
};

export const globalTypes = {};

export const decorators = [
  (renderStory) => {
    const [isDark, setDark] = React.useState(getInitialThemePreference);

    React.useEffect(() => {
      channel.on(DARK_MODE_EVENT_NAME, setDark);
      return () => channel.removeListener(DARK_MODE_EVENT_NAME, setDark);
    }, []);

    React.useLayoutEffect(() => {
      const resolvedTheme = isDark ? 'dark' : 'light';
      const themeClass = faencyThemes[resolvedTheme]['blue'];

      Object.values(faencyThemes.light).forEach((cls) => document.body.classList.remove(cls));
      Object.values(faencyThemes.dark).forEach((cls) => document.body.classList.remove(cls));

      document.body.classList.add(themeClass);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.classList.toggle('light', !isDark);
    }, [isDark]);

    return (
      <FaencyProvider forcedTheme={isDark ? 'dark' : 'light'} primaryColor="blue">
        {renderStory()}
      </FaencyProvider>
    );
  },
];

export const tags = ['autodocs'];
