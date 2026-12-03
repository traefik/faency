import React, { useMemo } from 'react';

import { Box, Flex, H1, H2, Text } from '../index';
import { useFaencyTheme } from '../styles/themeContext';

type Color = { token: string };
type ColorGroup = { name: string; colors: Color[]; alphaColors: Color[] };

const aliases: Record<string, string> = {
  dp: 'Elevations',
};

const groupColors = (tokens: string[]) =>
  tokens.reduce<ColorGroup[]>((acc, token) => {
    const nb = token.match(/\d+/g);

    if (!nb) {
      return [...acc, { name: token, colors: [{ token }], alphaColors: [] }];
    }

    const colorName = token.replace(`${nb}`, '');
    const isAlpha = colorName.endsWith('A');
    const colorGroupName = isAlpha ? colorName.replace('A', '') : colorName;
    const colorGroupIdx = acc.findIndex((k) => k.name === colorGroupName);

    if (colorGroupIdx > -1) {
      const group = acc[colorGroupIdx];
      acc[colorGroupIdx] = isAlpha
        ? { ...group, alphaColors: [...group.alphaColors, { token }] }
        : { ...group, colors: [...group.colors, { token }] };
      return acc;
    }

    return [
      ...acc,
      isAlpha
        ? { name: colorGroupName, colors: [], alphaColors: [{ token }] }
        : { name: colorGroupName, colors: [{ token }], alphaColors: [] },
    ];
  }, []);

// The hook lives in its own component: Storybook's source decorator calls the story outside the provider.
const ColorsPalette = () => {
  const { colors } = useFaencyTheme();
  const colorGroups = useMemo(() => groupColors(Object.keys(colors)), [colors]);

  return (
    <Flex css={{ flexDirection: 'column' }}>
      <H1 css={{ mb: '$6' }}>Colors</H1>

      {colorGroups.map((colorGroup) => (
        <Box key={colorGroup.name} css={{ mb: '$3' }}>
          <H2 css={{ mb: '$2', textTransform: 'capitalize' }}>
            {aliases[colorGroup.name] || colorGroup.name}
          </H2>
          {(['colors', 'alphaColors'] as const).map((type) => (
            <React.Fragment key={type}>
              {!!colorGroup[type].length && (
                <Flex css={{ bc: '$contentBg', mb: '$3', gap: '$3' }}>
                  {colorGroup[type].map((color) => (
                    <Flex
                      key={color.token}
                      css={{
                        flexDirection: 'column',
                        alignItems: 'center',
                        maxWidth: 80,
                      }}
                    >
                      <Box css={{ bc: colors[`${colorGroup.name}1`], mb: '$2' }}>
                        <Box css={{ size: 80, bc: colors[color.token] }} />
                      </Box>
                      <Text variant="subtle" css={{ pb: '$1', textAlign: 'center' }}>
                        {color.token}
                      </Text>
                      <Text variant="subtle" size="0" css={{ textAlign: 'center' }}>
                        {colors[color.token]}
                      </Text>
                    </Flex>
                  ))}
                </Flex>
              )}
            </React.Fragment>
          ))}
        </Box>
      ))}
    </Flex>
  );
};

export const Colors = () => <ColorsPalette />;

export default {
  title: 'Theme System/Colors',
};
