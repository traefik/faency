// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Box } from '../components/Box/Box';
import { Text } from '../components/Text';
import { PrimaryColor, useFaencyTheme } from '../styles/themeContext';

const meta: Meta = {
  title: 'Theme System/Theme Test',
  parameters: {
    docs: {
      description: {
        component: 'Test the theme system with dynamic primary color switching.',
      },
    },
  },
};

export default meta;

const PRIMARY_COLORS: PrimaryColor[] = [
  'neon',
  'blue',
  'orange',
  'red',
  'green',
  'deepBlue',
  'grayBlue',
];

// The hook lives in its own component: Storybook's source decorator calls the story outside the provider.
const ThemeInfo = () => {
  const { mode, resolvedTheme, primaryColor, setPrimaryColor } = useFaencyTheme();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '24px' }}>
      <Box css={{ p: '$5', bc: '$deepBlue3', br: '$3' }}>
        <Text size="5" css={{ fontWeight: 'bold', mb: '$3', display: 'block' }}>
          Current Theme State
        </Text>
        <div style={{ display: 'grid', gap: '12px' }}>
          <Text size="3">
            <strong>Mode:</strong> {mode}
          </Text>
          <Text size="3">
            <strong>Resolved Theme:</strong> {resolvedTheme}
          </Text>
          <Text size="3">
            <strong>Primary Color:</strong> {primaryColor}
          </Text>
        </div>
      </Box>

      <div>
        <Text size="4" css={{ fontWeight: 'bold', mb: '$3', display: 'block' }}>
          Change Primary Color Programmatically
        </Text>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {PRIMARY_COLORS.map((color) => {
            const selected = primaryColor === color;

            return (
              <Box
                as="button"
                type="button"
                key={color}
                aria-pressed={selected}
                onClick={() => setPrimaryColor(color)}
                css={{
                  display: 'inline-flex',
                  ai: 'center',
                  gap: '$2',
                  py: '$3',
                  px: '$4',
                  br: '$3',
                  border: '2px solid',
                  borderColor: selected ? `$${color}9` : `$${color}6`,
                  bc: selected ? `$${color}5` : `$${color}3`,
                  c: selected ? `$${color}12` : `$${color}11`,
                  fontSize: '$3',
                  fontWeight: selected ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <Box
                  as="span"
                  aria-hidden
                  css={{ size: '12px', br: '50%', bc: `$${color}9`, flexShrink: 0 }}
                />
                {color.charAt(0).toUpperCase() + color.slice(1)}
              </Box>
            );
          })}
        </div>
      </div>

      <div>
        <Text size="4" css={{ fontWeight: 'bold', mb: '$3', display: 'block' }}>
          Demo Content with Current Theme
        </Text>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1fr 1fr' }}>
          <Box css={{ p: '$4', bc: `$${primaryColor}4`, br: '$2' }}>
            <Text css={{ c: `$${primaryColor}11` }}>Primary Color Step 4</Text>
          </Box>
          <Box css={{ p: '$4', bc: `$${primaryColor}6`, br: '$2' }}>
            <Text css={{ c: `$${primaryColor}12` }}>Primary Color Step 6</Text>
          </Box>
          <Box css={{ p: '$4', bc: `$${primaryColor}8`, br: '$2' }}>
            <Text css={{ c: '$loContrast' }}>Primary Color Step 8</Text>
          </Box>
          <Box css={{ p: '$4', bc: `$${primaryColor}10`, br: '$2' }}>
            <Text css={{ c: '$loContrast' }}>Primary Color Step 10</Text>
          </Box>
        </div>
      </div>
    </div>
  );
};

export const ThemeAPITest: StoryFn = () => <ThemeInfo />;
