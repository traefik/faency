// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import React from 'react';

import { Button } from '../components/Button/Button';
import { Flex } from '../components/Flex/Flex';
import { Text } from '../components/Text/Text';
import { useFaencyTheme } from '../styles/themeContext';
import { tokens } from '../styles/tokens.css';

type Args = { light: string; dark: string };

const meta: Meta<Args> = {
  title: 'Theme System/Token Overrides',
  parameters: {
    docs: {
      description: {
        component:
          'Apps read and override tokens through the exported `tokens`. This story overrides `buttonRedBg` on a wrapper so it stays inside the story; in an app, set overrides on `<body>` so popups get them too. See "Using and Overriding Tokens in Your App" in the user guide.',
      },
    },
  },
  argTypes: {
    light: { control: 'color' },
    dark: { control: 'color' },
  },
  args: {
    light: '#b42318',
    dark: '#f97066',
  },
};

export default meta;

const Sample = ({ title }: { title: string }) => (
  <Flex direction="column" gap={2}>
    <Text size={3} weight="medium">
      {title}
    </Text>
    <Button variant="red">Delete route</Button>
  </Flex>
);

const snippet = ({ light, dark }: Args) => `import { globalStyle } from '@vanilla-extract/css';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { Button, themes, tokens } from '@traefik-labs/faency';

// Global override, in your app's .css.ts. Set the variables on <body>, which holds
// the theme class, so popups get them too. One rule per mode, holding all your overrides.
// themes.<mode>.<primaryColor>: here light mode with the blue primary color.
globalStyle(\`body.\${themes.light.blue}\`, {
  vars: {
    [tokens.colors.buttonRedBg]: '${light}',
    [tokens.colors.cardBackground]: '#f8f9fb',
    [tokens.colors.textSubtle]: 'hsla(210, 40%, 20%, 0.62)',
  },
});
globalStyle(\`body.\${themes.dark.blue}\`, {
  vars: {
    [tokens.colors.buttonRedBg]: '${dark}',
    [tokens.colors.cardBackground]: 'hsl(210, 55%, 12%)',
    [tokens.colors.textSubtle]: 'hsla(210, 40%, 90%, 0.62)',
  },
});

// Global override at runtime, for apps without vanilla-extract
// (apply again when the theme changes):
const vars = assignInlineVars({
  [tokens.colors.buttonRedBg]: resolvedTheme === 'dark' ? '${dark}' : '${light}',
});
Object.entries(vars).forEach(([name, value]) => document.body.style.setProperty(name, value));

// Local override: only this subtree, as in the story.
<div style={assignInlineVars({ [tokens.colors.buttonRedBg]: '${light}' })}>
  <Button variant="red">Delete route</Button>
</div>

// Use a token as a value, e.g. a chart mark matching the button:
<circle fill={tokens.colors.buttonRedBg} />`;

// The hook lives in its own component: Storybook's source decorator calls the story outside the provider.
const ButtonRedDemo = ({ light, dark }: Args) => {
  const { resolvedTheme } = useFaencyTheme();

  return (
    <Flex gap={6} wrap="wrap">
      <Sample title="Theme default" />
      <div
        style={assignInlineVars({
          [tokens.colors.buttonRedBg]: resolvedTheme === 'dark' ? dark : light,
        })}
      >
        <Sample title="Overridden" />
      </div>
    </Flex>
  );
};

export const ButtonRed: StoryFn<Args> = (args) => <ButtonRedDemo {...args} />;

ButtonRed.parameters = {
  docs: {
    source: {
      language: 'tsx',
      transform: (_code: string, { args }: { args: Args }) => snippet(args),
    },
  },
};
