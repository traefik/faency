# Faency User Guide

This guide covers setting up Faency in a React app, theming, styling with tokens, and writing your own styles. For each component's props and variants, see the [Storybook](https://traefik.github.io/faency).

Upgrading from v13? See the [Migration Guide](./MIGRATION.md).

## Table of Contents

- [Installation](#installation)
- [Setup](#setup)
- [Theming](#theming)
- [Using Components](#using-components)
- [The `css` Prop](#the-css-prop)
- [Design Tokens](#design-tokens)
- [Writing Your Own Styles](#writing-your-own-styles)
- [TypeScript](#typescript)
- [Best Practices](#best-practices)
- [Example App](#example-app)

---

## Installation

```bash
npm install @traefik-labs/faency
# or
yarn add @traefik-labs/faency
```

Faency needs React 18 or later as a peer dependency.

---

## Setup

### Theme Provider

Wrap your app with `FaencyProvider`. Every component needs it: it puts the theme class on `<body>`, so components and popups (rendered at the end of `<body>`) get the theme tokens.

```tsx
import { Badge, Box, FaencyProvider } from '@traefik-labs/faency';

const App = () => (
  <FaencyProvider defaultTheme="system" primaryColor="blue">
    <Box css={{ p: '$4' }}>
      <Badge variant="blue">Hello Faency!</Badge>
    </Box>
  </FaencyProvider>
);
```

See [Theming](#theming) for the provider props.

### Styles

In the ES module build, each component imports its own CSS file. A bundler such as Vite or webpack picks these up, so there is nothing to import and only the styles of the components you use end up in your app.

If you load the CommonJS build (`require`), or want all styles in one file with a fixed order, import the full stylesheet in your entry point (e.g., `App.tsx` or `index.tsx`) instead:

```tsx
import '@traefik-labs/faency/style.css';
```

Use one or the other: importing `style.css` alongside the ES module build loads the same styles twice.

Node can't load `.css` imports, so tools that run the ES module build in Node without a bundler need to hand Faency to their bundler:

- **Vitest**: inline the package with `test.server.deps.inline: ['@traefik-labs/faency']`.
- **Server-side rendering**: make sure your framework bundles `@traefik-labs/faency` rather than loading it as an external Node module, and [collect the `css` prop rules](#server-side-rendering).

Jest loads the CommonJS build by default, which has no CSS imports, so it needs no change.

### Server-Side Rendering

The `css` prop writes its rules in the browser. With server rendering, collect them during the render with a `FaencyStyleSheet`, so the HTML holds them before the page hydrates. Create one sheet per request: a shared one would mix the CSS of different pages and keep growing.

Next.js Pages Router, in `pages/_document.tsx`:

```tsx
import { FaencyStyleSheet } from '@traefik-labs/faency';
import Document, { DocumentContext } from 'next/document';

export default class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const sheet = new FaencyStyleSheet();
    const renderPage = ctx.renderPage;
    ctx.renderPage = () =>
      renderPage({ enhanceApp: (App) => (props) => sheet.collect(<App {...props} />) });
    const initialProps = await Document.getInitialProps(ctx);
    return { ...initialProps, styles: [initialProps.styles, sheet.getStyleElement()] };
  }
}
```

Next.js App Router, in a client component that wraps the root layout's children:

```tsx
'use client';

import { FaencyStyleSheet } from '@traefik-labs/faency';
import { useServerInsertedHTML } from 'next/navigation';
import { ReactNode, useState } from 'react';

export const FaencyStyleRegistry = ({ children }: { children: ReactNode }) => {
  const [sheet] = useState(() => new FaencyStyleSheet());
  useServerInsertedHTML(() => sheet.flush());
  return typeof window === 'undefined' ? sheet.collect(children) : children;
};
```

`getStyleElement()` returns every rule collected so far, and `flush()` only the new ones, for streaming. In the browser, Faency reads the rules already in the page and doesn't add them again.

---

## Theming

Faency has light and dark themes and seven primary colors.

### Provider Props

| Prop           | Type                            | Default     | Description                                                     |
| -------------- | ------------------------------- | ----------- | --------------------------------------------------------------- |
| `defaultTheme` | `'light' \| 'dark' \| 'system'` | `'system'`  | Initial mode; `'system'` follows the OS preference              |
| `primaryColor` | `PrimaryColor`                  | `'blue'`    | Primary color; changing the prop overrides `setPrimaryColor`    |
| `forcedTheme`  | `'light' \| 'dark'`             | `undefined` | Locks the theme, ignoring the mode and the OS (e.g., Storybook) |

`PrimaryColor` is one of:

| Color      | Description            |
| ---------- | ---------------------- |
| `neon`     | Bright green           |
| `blue`     | Classic blue (default) |
| `orange`   | Vibrant orange         |
| `red`      | Bold red               |
| `green`    | Natural green          |
| `deepBlue` | Deep navy blue         |
| `grayBlue` | Muted blue-gray        |

### Changing the Theme at Runtime

`useFaencyTheme` reads and changes the theme:

```tsx
import { Button, Flex, Text, useFaencyTheme } from '@traefik-labs/faency';

const ThemeControls = () => {
  const { resolvedTheme, primaryColor, setMode, setPrimaryColor } = useFaencyTheme();

  return (
    <Flex direction="column" gap={2}>
      <Text>
        {resolvedTheme} theme, {primaryColor} primary color
      </Text>
      <Flex gap={2}>
        <Button onClick={() => setMode('light')}>Light</Button>
        <Button onClick={() => setMode('dark')}>Dark</Button>
        <Button onClick={() => setMode('system')}>System</Button>
        <Button variant="secondary" onClick={() => setPrimaryColor('orange')}>
          Orange
        </Button>
      </Flex>
    </Flex>
  );
};
```

It returns:

```typescript
{
  mode: ThemeMode;                  // The mode setting: 'light', 'dark' or 'system'
  resolvedTheme: 'light' | 'dark';  // The theme actually applied
  primaryColor: PrimaryColor;
  colors: ColorMap;                 // Raw color values of the current theme
  setMode: (mode: ThemeMode) => void;
  setPrimaryColor: (color: PrimaryColor) => void;
}
```

---

## Using Components

Import components from the package root:

```tsx
import { Button, Card, Flex, Text } from '@traefik-labs/faency';

const Welcome = () => (
  <Card>
    <Flex direction="column" gap={3}>
      <Text size="5" weight="medium">
        Welcome back
      </Text>
      <Text variant="subtle">Your routes are up to date.</Text>
      <Flex gap={2}>
        <Button>Open dashboard</Button>
        <Button variant="secondary">Dismiss</Button>
      </Flex>
    </Flex>
  </Card>
);
```

Each component's variants and props are documented in the [Storybook](https://traefik.github.io/faency). Most components also take:

- `css`: one-off styles with tokens, see [The `css` Prop](#the-css-prop)
- `className` and `style`
- `as`: render a different element or component, such as `<Text as="p">` or `<Button as={RouterLink}>`

---

## The `css` Prop

Every component takes a `css` prop for one-off styles. It takes CSS properties in camelCase, [tokens](#design-tokens) with a `$` prefix, and shorthands for common properties:

```tsx
<Box css={{ p: '$4', bc: '$contentBg', c: '$hiContrast', br: '$2' }}>Content</Box>
```

It also takes selectors, `@media …` queries and these breakpoints:

| Key        | Applies                              |
| ---------- | ------------------------------------ |
| `@mobile`  | under 768px                          |
| `@tablet`  | 768px and up                         |
| `@laptopS` | 1024px and up                        |
| `@laptop`  | 1280px and up                        |
| `@desktop` | 1440px and up                        |
| `@hover`   | when a pointer can hover             |
| `@motion`  | when the user prefers reduced motion |
| `@dark`    | when the system is in dark mode      |
| `@light`   | when the system is in light mode     |

`@tablet`, `@laptopS`, `@laptop` and `@desktop` apply from their width up, so write the small-screen style first and override it for larger screens. Use `@mobile` for phone-only styles.

```tsx
<Box
  css={{ p: '$4', '&:hover': { bc: '$contentBg' }, '& > p': { m: 0 }, '@tablet': { p: '$6' } }}
/>
```

The `css` prop becomes a rule in a `<style>` tag, written the first time the component renders. Its plain properties beat the component's base styles, but never its states, such as `:hover`, `:focus-visible`, `:disabled` or `[data-state=open]`: a ghost Button with `css={{ c: '$blue9' }}` still takes its own hover color. To change a state, write its selector, such as `'&:hover': { c: '$blue9' }`: the selectors you write beat the component's own. Tokens become CSS variables, also inside longer values such as `'1px solid $gray6'`, so [token overrides](#overriding-tokens) apply. An unknown token is left as written, and logs a warning outside production.

A few things to know:

- A key that starts with `:` applies to the element itself: `':hover'` is the same as `'&:hover'`. A key that contains `&`, such as `':focus-within > &'`, is used as written.
- Every distinct object adds a rule, kept until the page unloads. Pass values that change often, such as a measured width or an animation step, through `style` instead.
- The `style` prop stays inline, so it beats `css` and every state.
- `css` can't declare `@keyframes`. Without the vanilla-extract plugin, render a `<style>` with the `@keyframes` rule once and use its name in `animation`.
- With server rendering, the rules are written in the browser unless you [collect them](#server-side-rendering): without that, every `css` prop style is missing until the page hydrates.

### Shorthands

| Shorthand                      | CSS property                               | Example               |
| ------------------------------ | ------------------------------------------ | --------------------- |
| `p`, `pt`, `pr`, `pb`, `pl`    | `padding`, `padding-top`…                  | `p: '$4'`             |
| `px` / `py`                    | horizontal / vertical padding              | `px: '$4'`            |
| `m`, `mt`, `mr`, `mb`, `ml`    | `margin`, `margin-top`…                    | `mt: '$2'`            |
| `mx` / `my`                    | horizontal / vertical margin               | `mx: 'auto'`          |
| `w` / `h`                      | `width` / `height`                         | `w: '$9'`             |
| `size`                         | `width` and `height`                       | `size: '$5'`          |
| `bc`                           | `background-color`                         | `bc: '$blue4'`        |
| `c`                            | `color`                                    | `c: '$blue11'`        |
| `br`                           | `border-radius`                            | `br: '$2'`            |
| `btlr`, `btrr`, `bblr`, `bbrr` | `border-top-left-radius`…                  | `btlr: '$3'`          |
| `bs`                           | `box-shadow`                               | `bs: 'none'`          |
| `fd`                           | `flex-direction`                           | `fd: 'column'`        |
| `fw`                           | `flex-wrap`                                | `fw: 'wrap'`          |
| `ai` / `ac`                    | `align-items` / `align-content`            | `ai: 'center'`        |
| `jc`                           | `justify-content`                          | `jc: 'space-between'` |
| `as`                           | `align-self` (inside `css`, not the prop)  | `as: 'flex-start'`    |
| `fg` / `fs` / `fb`             | `flex-grow` / `flex-shrink` / `flex-basis` | `fg: 1`               |
| `ta`                           | `text-align`                               | `ta: 'center'`        |
| `lh`                           | `line-height`                              | `lh: 1.5`             |
| `ox` / `oy`                    | `overflow-x` / `overflow-y`                | `oy: 'auto'`          |
| `pe`                           | `pointer-events`                           | `pe: 'none'`          |
| `us`                           | `user-select`                              | `us: 'none'`          |

---

## Design Tokens

Tokens are referenced with a `$` prefix in the `css` prop, and through `tokens` everywhere else.

### Spacing (`p`, `m`, `gap`…)

```
$1: 4px    $4: 20px    $7: 48px
$2: 8px    $5: 24px    $8: 64px
$3: 16px   $6: 32px    $9: 80px
```

### Sizes (`w`, `h`, `size`)

```
$1: 4px    $4: 20px    $7: 40px    $10: 80px
$2: 8px    $5: 24px    $8: 48px
$3: 16px   $6: 32px    $9: 64px
```

### Border Radius

```
$1: 4px   $3: 8px    $round: 50%     $button: 8px
$2: 6px   $4: 12px   $pill: 9999px
```

### Typography

Font sizes, from `$0` (11px) to `$12` (38px):

```
$0: 11px   $3: 14px   $6: 20px   $9: 26px    $12: 38px
$1: 12px   $4: 16px   $7: 22px   $10: 28px
$2: 13px   $5: 18px   $8: 24px   $11: 32px
```

Font weights: `$light` (300), `$regular` (400), `$medium` (500), `$semiBold` (600), `$bold` (700). Font family: `$rubik`.

### Color Scales

Each color has 12 steps, from the background shades to the text shades:

```tsx
$blue1; // App background
$blue3; // Component background
$blue6; // Border
$blue9; // Solid (the primary color step)
$blue11; // Low-contrast text
$blue12; // High-contrast text
```

The scales are `$neon`, `$blue`, `$orange`, `$red`, `$green`, `$deepBlue`, `$grayBlue`, `$gray`, `$slate` and `$purple`, most with an alpha variant (`$blueA6`). The [Colors story](https://traefik.github.io/faency/?path=/story/theme-system-colors--colors) shows every value.

### Semantic Colors

```tsx
$primary; // Primary color, from the provider's primaryColor
$primaryTint; // Primary color at 5% opacity, for hover tints
$contentBg; // Page background
$hiContrast; // Main text
$loContrast; // Opposite of $hiContrast, e.g. text on a solid color
$focusOutline; // Focus ring
$divider; // Dividers and borders
```

Components also have their own tokens, such as `$cardBackground`, `$textSubtle` or `$buttonRedBg`, which you can [override](#overriding-tokens).

### Tone and Chart Colors

Tone tokens color status UI. Each tone (`Success`, `Warning`, `Danger`, `Info`, `Neutral`) has four tokens:

```tsx
$toneSuccessSolid; // Dots, bars, icons
$toneSuccessText; // Colored text
$toneSuccessSurface; // Tinted background
$toneSuccessBorder; // Border of the tinted surface
```

Chart tokens are for theming a chart library; Faency ships no charts:

```tsx
$chartSeries1;
$chartSeries2;
$chartSeries3; // Series palette
$chartStatusGood;
$chartStatusWarning;
$chartStatusSerious;
$chartStatusCritical;
$chartGrid;
$chartAxis;
```

### Tokens Outside the `css` Prop

`tokens` holds every token as a CSS variable reference, such as `tokens.colors.primary`, which is `var(--…)`. The variable names are generated at build time, so always go through `tokens` and never write a name by hand.

Use a token anywhere a CSS value is accepted, including the SVG of a chart library:

```tsx
import { tokens } from '@traefik-labs/faency';

<path fill={tokens.colors.primary} />;
```

Where a raw color is needed instead, such as a canvas chart, use `lightColors` / `darkColors` from `@traefik-labs/faency/vanilla`, or `colors` from `useFaencyTheme()`.

### Overriding Tokens

To override a token, set its variable on `<body>`, where `FaencyProvider` puts the theme class. Setting it lower in the tree also works, but popups render at the end of `<body>` and would miss it.

With vanilla-extract in your app, add one `globalStyle` rule per mode holding all your overrides. `themes.<mode>.<primaryColor>` is the theme class for that mode and primary color, such as `themes.light.blue` for light mode with the blue primary color; use the primary color your app sets on `FaencyProvider`.

```ts
// app.css.ts
import { globalStyle } from '@vanilla-extract/css';
import { themes, tokens } from '@traefik-labs/faency/vanilla';

globalStyle(`body.${themes.light.blue}`, {
  vars: {
    [tokens.colors.buttonRedBg]: '#b42318',
    [tokens.colors.cardBackground]: '#f8f9fb',
    [tokens.colors.textSubtle]: 'hsla(210, 40%, 20%, 0.62)',
  },
});
globalStyle(`body.${themes.dark.blue}`, {
  vars: {
    [tokens.colors.buttonRedBg]: '#f97066',
    [tokens.colors.cardBackground]: 'hsl(210, 55%, 12%)',
    [tokens.colors.textSubtle]: 'hsla(210, 40%, 90%, 0.62)',
  },
});
```

Without it, set the variable at runtime with `assignInlineVars` from `@vanilla-extract/dynamic`:

```tsx
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useFaencyTheme, tokens } from '@traefik-labs/faency';

const useTokenOverrides = () => {
  const { resolvedTheme } = useFaencyTheme();

  useLayoutEffect(() => {
    const vars = assignInlineVars({
      [tokens.colors.buttonRedBg]: resolvedTheme === 'dark' ? '#f97066' : '#b42318',
    });
    Object.entries(vars).forEach(([name, value]) => document.body.style.setProperty(name, value));
    return () => Object.keys(vars).forEach((name) => document.body.style.removeProperty(name));
  }, [resolvedTheme]);
};
```

The [Token Overrides story](https://traefik.github.io/faency/?path=/docs/theme-system-token-overrides--docs) shows both in action.

---

## Writing Your Own Styles

For variants, styles shared across components, or styles that must be in the page before it loads, write [vanilla-extract](https://vanilla-extract.style) styles in your app's `.css.ts` files. They are turned into a static stylesheet at build time.

1. Install `@vanilla-extract/css` (and `@vanilla-extract/recipes` for variants) plus the bundler plugin for your app: `@vanilla-extract/vite-plugin`, `@vanilla-extract/next-plugin`, `@vanilla-extract/webpack-plugin`…
2. In `.css.ts` files, import from `@traefik-labs/faency/vanilla`, not from `@traefik-labs/faency`. It holds only the design system values and helpers, so your build does not load React or the components. It imports the theme CSS, so load it through the vanilla-extract plugin or a bundler, not plain Node.

`@traefik-labs/faency/vanilla` exports:

| Export                                           | What it is                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `tokens`                                         | Every token as a CSS variable, such as `tokens.colors.primary` or `tokens.space[2]` |
| `themes`, `lightTheme`, `darkTheme`              | Theme classes, `themes.<mode>.<primaryColor>`                                       |
| `breakpoints`, `breakpointWidths`                | Media queries, such as `breakpoints.laptop`, and their widths in pixels             |
| `lightColors`, `darkColors`                      | Raw color values, such as `lightColors.orange11`                                    |
| `elevationVariants`                              | Background and shadow per elevation level, such as `elevationVariants[4]`           |
| `cardRing`                                       | Variable for a ring on a `Card`, drawn with its elevation shadow                    |
| `styleRule`, `globalStyleRules`, `keyframesRule` | Write `style()`, `globalStyle()` and `keyframes()` rules with Faency shorthands     |
| `resolveTokens`                                  | Replaces `$token` references in a single CSS value                                  |

### `styleRule`

`styleRule()` takes a style object written like the `css` prop and returns a vanilla-extract style, with tokens (also inside longer values, such as `'1px solid $gray6'` or `'-$2'`), nested `&` selectors such as `'&:hover'` or `'.parent &'`, and breakpoints such as `'@laptop'`. An unknown token throws, so a typo fails the build instead of shipping invalid CSS. Inside `vars`, other `$` text is kept as written.

A nested selector must target the element being styled: vanilla-extract does not allow styling children from a `style()`, so give those their own `globalStyle()`.

vanilla-extract writes every `@media` rule after the plain rules, so a breakpoint overrides the plain declarations of the same selector, whatever order they are written in: `{ '@tablet': { color: 'red' }, color: 'blue' }` is red from 768px.

A `vars` block sets CSS variables. Its values have no property to pick a token scale from, so `$name` is looked up in the colors; write other tokens with their scale, such as `{ vars: { '--gap': '$space$2' } }`.

```ts
// TransformableContainer.css.ts
import { globalStyle, style } from '@vanilla-extract/css';
import { globalStyleRules, styleRule } from '@traefik-labs/faency/vanilla';

export const container = style(
  styleRule({
    height: '24px',
    px: '$2',
    overflow: 'hidden',
    '&:hover': { bc: '$primary' },
    '@laptop': { height: '32px' },
  }),
);

globalStyleRules({
  [`${container} > div`]: { transition: 'transform 150ms ease 50ms' },
  [`${container}:hover > div`]: { transform: 'translateY(-24px)' },
}).forEach(([selector, rule]) => globalStyle(selector, rule));
```

```tsx
// TransformableContainer.tsx
import { Flex } from '@traefik-labs/faency';

import { container } from './TransformableContainer.css';

export const TransformableContainer = (props) => <Flex className={container} {...props} />;
```

### Variants

Use a `recipe()`, and pass each variant style through `styleRule()`:

```ts
import { recipe } from '@vanilla-extract/recipes';
import { styleRule } from '@traefik-labs/faency/vanilla';

export const label = recipe({
  base: styleRule({ fontWeight: '$regular', mb: '$2' }),
  variants: { tone: { danger: styleRule({ c: '$red11' }) } },
});
```

### Global Styles and Keyframes

```ts
// app.css.ts
import { globalStyle, keyframes, style } from '@vanilla-extract/css';
import { globalStyleRules, keyframesRule } from '@traefik-labs/faency/vanilla';

globalStyleRules({
  body: { bc: '$contentBg', fontFamily: '$rubik' },
  'html, body, #__next': { height: '100vh' },
  a: { textDecoration: 'none' },
}).forEach(([selector, rule]) => globalStyle(selector, rule));

const scroll = keyframes(keyframesRule({ from: { mt: 0 }, to: { mt: '-$5' } }));

export const scrolling = style({ animation: `${scroll} 10s linear infinite` });
```

---

## TypeScript

Faency ships its type definitions. Each component exports its props type:

```tsx
import { Button, type ButtonProps } from '@traefik-labs/faency';

const SubmitButton = (props: ButtonProps) => <Button type="submit" {...props} />;
```

To take a `css` prop in your own component:

```tsx
import { Box, type CSSProps } from '@traefik-labs/faency';

interface TagProps extends CSSProps {
  label: string;
}

const Tag = ({ label, css }: TagProps) => <Box css={css}>{label}</Box>;
```

To type a `css` object kept in a variable, use `CSS`:

```tsx
import { Box, type CSS } from '@traefik-labs/faency';

const card: CSS = { p: '$4', br: '$3', '&:hover': { bc: '$deepBlue2' } };

<Box css={card} />;
```

Theme types:

```tsx
import type { PrimaryColor, ThemeMode } from '@traefik-labs/faency';
```

---

## Best Practices

### Use Tokens, Not Hardcoded Values

Tokens follow the theme and keep spacing consistent:

```tsx
// ✅ Follows the theme
<Box css={{ bc: '$contentBg', c: '$hiContrast', p: '$4' }}>Content</Box>

// ❌ Stays white in dark mode, and the spacing is arbitrary
<Box css={{ bc: '#ffffff', c: '#000000', p: '23px' }}>Content</Box>
```

### Lay Out with Flex and Grid

`Flex` and `Grid` take `gap`, `align`, `justify` and more as props, so layouts need no `css`:

```tsx
<Flex direction="column" gap={4}>
  <Flex justify="between" align="center">
    <Text size="5">Title</Text>
    <Button>Action</Button>
  </Flex>
  <Card>
    <Text>Content area</Text>
  </Card>
</Flex>
```

### Use the Component Before the `css` Prop

Reach for a variant or prop first (`<Text variant="subtle">`, `<Button variant="red">`), and keep the `css` prop for one-off adjustments. Variants follow the theme and any token overrides; inline values don't.

---

## Example App

```tsx
import { Button, Card, FaencyProvider, Flex, H1, Text, useFaencyTheme } from '@traefik-labs/faency';

const ThemeControls = () => {
  const { resolvedTheme, setMode, setPrimaryColor } = useFaencyTheme();

  return (
    <Card>
      <Flex direction="column" gap={3}>
        <Text size="4" weight="medium">
          Theme: {resolvedTheme}
        </Text>
        <Flex gap={2}>
          <Button onClick={() => setMode('light')}>Light</Button>
          <Button onClick={() => setMode('dark')}>Dark</Button>
          <Button onClick={() => setMode('system')}>System</Button>
        </Flex>
        <Flex gap={2}>
          <Button variant="secondary" onClick={() => setPrimaryColor('blue')}>
            Blue
          </Button>
          <Button variant="secondary" onClick={() => setPrimaryColor('orange')}>
            Orange
          </Button>
          <Button variant="secondary" onClick={() => setPrimaryColor('green')}>
            Green
          </Button>
        </Flex>
      </Flex>
    </Card>
  );
};

const App = () => (
  <FaencyProvider primaryColor="blue">
    <Flex direction="column" gap={4} css={{ p: '$6', minHeight: '100vh', bc: '$contentBg' }}>
      <H1>Faency Demo</H1>
      <ThemeControls />
      <Card>
        <Flex direction="column" gap={2}>
          <Text size="5" weight="medium">
            Welcome to Faency
          </Text>
          <Text variant="subtle">The design system for Traefik Labs applications</Text>
        </Flex>
      </Card>
      <Flex gap={3}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="red">Delete</Button>
        <Button ghost>Ghost</Button>
      </Flex>
    </Flex>
  </FaencyProvider>
);

export default App;
```

---

## More

- [Storybook](https://traefik.github.io/faency): every component with its variants and props
- [Migration Guide](./MIGRATION.md): upgrading from v13
- [GitHub repository](https://github.com/traefik/faency): source code and issues
- [Contributing](../CONTRIBUTING.md): for contributors
