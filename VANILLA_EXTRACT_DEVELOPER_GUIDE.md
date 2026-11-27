# Component Development Guide

How Faency's vanilla-extract styling works, and how to write or change a component.

## Table of Contents

**Getting Started:**

- [Understanding the System](#understanding-the-system)
- [Writing a Component](#writing-a-component) - Naming, files and step-by-step
- [Exports and Releases](#exports-and-releases)
- [Component Theme Tokens](#component-theme-tokens)

**Reference:**

- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)
- [Component Checklist](#component-checklist)
- [Best Practices](#best-practices)

---

## Understanding the System

### Architecture Overview

```text
styles/
├── tokens.css.ts          # Theme contract (design token definitions)
├── themes.css.ts          # Light/dark theme implementations (one class per theme × primary color)
├── themeContext.tsx       # FaencyProvider and useFaencyTheme
├── cssProps.ts            # `css` prop processor (token and shorthand support)
├── useInlineStyle.ts      # Hook that turns `css` + `style` into the inline style object
├── cx.ts                  # Class name joiner
├── resolveColor.ts        # Resolves `$token` color strings to tokens
├── breakpoints.css.ts     # Media queries (bp1–bp4, motion, hover, dark)
├── polymorphic.ts         # Reusable polymorphic component types
├── createPolymorphicPart.tsx # Factory for Radix parts that take `as`
├── recipeVariants.ts      # RecipeVariantProps and splitVariants
├── types.ts               # Shared prop types (spacing, size tokens, …)
├── textVariants.css.ts    # Shared text variant definitions (DRY)
├── utils.css.ts           # Utility recipes
└── index.ts               # Barrel for some of the files above
```

### How It Works

1. **Theme Contract** ([`styles/tokens.css.ts`](styles/tokens.css.ts)): Defines the shape of design tokens (colors, spacing, fonts, etc.)
2. **Theme Implementations** ([`styles/themes.css.ts`](styles/themes.css.ts)): Provides actual values for light and dark themes
3. **Theme Provider** ([`styles/themeContext.tsx`](styles/themeContext.tsx)): React context that manages theme state and applies theme classes
4. **CSS Props** ([`styles/cssProps.ts`](styles/cssProps.ts)): Resolves the `css` prop's tokens and shorthands
5. **Polymorphic Types** ([`styles/polymorphic.ts`](styles/polymorphic.ts)): Reusable TypeScript utilities for components with `as` prop
6. **Build-Time Processing**: vanilla-extract generates static CSS at build time (no runtime CSS-in-JS)

### Theming System

Storybook wraps every story in the provider in [`.storybook/preview.jsx`](.storybook/preview.jsx) (simplified):

```jsx
<FaencyProvider forcedTheme={isDark ? 'dark' : 'light'} primaryColor="blue">
  {/* All stories render here */}
</FaencyProvider>
```

**Key Points:**

- `FaencyProvider` applies the theme class for the resolved theme and primary color to `document.body`
- Props: `defaultTheme` (`'light' | 'dark' | 'system'`, default `'system'`), `forcedTheme`, `primaryColor` (default `'blue'`)
- Every component needs it: `useInlineStyle` calls `useFaencyTheme()`, which throws outside the provider
- It also mounts the Radix Tooltip provider, so tooltips work without extra setup
- Storybook's dark mode toggle controls the theme globally; individual stories don't need their own providers

### CSS Prop Support

**⚠️ REQUIRED: All components MUST support the `css` prop.**

The `css` prop lets users apply custom styles with design tokens and shorthand syntax:

```tsx
<Box css={{ px: '$4', py: '$6', bc: '$deepBlue6' }} />
```

**Implementation Reference:** [`components/Button/Button.tsx`](components/Button/Button.tsx), [`components/Text/Text.tsx`](components/Text/Text.tsx)

**Required imports:**

```tsx
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { useInlineStyle } from '@/styles/useInlineStyle';

// In the component, after destructuring `className`, `css` and `style`:
const mergedStyles = useInlineStyle(css, style);

return <Component className={cx(recipeClass, className)} style={mergedStyles} {...props} />;
```

`cx` joins class names and skips empty ones. Use it rather than template strings or `.join(' ')`.

`useInlineStyle` resolves the `css` prop's tokens, merges `style` over it and assigns the inline vars. Don't repeat that merge by hand with `processCSSProp` and `assignInlineVars`.

---

## Writing a Component

### Naming Conventions and File Structure

#### File Naming

- **Component**: `ComponentName.tsx`
- **Styles**: `ComponentName.css.ts`
- **Tests**: `ComponentName.test.tsx`
- **Stories**: `ComponentName.stories.tsx`
- **Theme tokens (if needed)**: `ComponentName.theme.ts`
- **Barrel**: `index.ts`

#### Component Naming

The complete naming pattern (see [Text.tsx](components/Text/Text.tsx)):

- Internal type: `TextComponent` (for typing the implementation)
- Internal implementation: `TextComponentImpl`
- Exported props type: `TextProps`
- Exported component: `Text`
- Display name: `'Text'` (matches exported name)

Use `RecipeVariantProps<typeof recipe>` for variant types and `splitVariants(recipe, rest)` to pass them to the recipe (see [Variant props missing or not type-checked](#variant-props-missing-or-not-type-checked)).

**Re-exported Radix parts.** Parts re-exported unwrapped (e.g. `export const Popover = PopoverPrimitive.Root`) don't get a `…Props` alias; consumers can use `React.ComponentProps<typeof Popover>`. Add a `…Props` type once the part is wrapped (e.g. gains `css`, `className` or extra behavior).

**Radix parts that render an element** (triggers, items, anchors) take the polymorphic `as` prop instead of exposing `asChild`; internally they pass `asChild` to the Radix primitive and render the `as` element inside it, so the Radix behavior lands on that element. Build them with [`createPolymorphicPart`](styles/createPolymorphicPart.tsx) instead of writing the `forwardRef` by hand; it also handles `css`/`style` and an optional base class:

```tsx
export const DropdownMenuItem = createPolymorphicPart<'div', DropdownMenuItemOwnProps>(
  DropdownMenuPrimitive.Item,
  { displayName: 'DropdownMenuItem', className: dropdownMenuItem },
);
```

See [Popover.tsx](components/Popover/Popover.tsx) and [DropdownMenu.tsx](components/DropdownMenu/DropdownMenu.tsx). Parts that don't take `as` omit `asChild` from their props.

#### Recipe Naming

Use camelCase + "Recipe" suffix in `.css.ts` files:

```typescript
export const textRecipe = recipe({...});
export const badgeRecipe = recipe({...});
export const buttonRecipe = recipe({...});
```

### Step-by-Step Guide

#### 1. Create the Styles File

Create `ComponentName.css.ts` alongside your component.

- Import tokens from `@/styles/tokens.css`
- Use `style()` for base styles
- Use `recipe()` for variant-based styles
- Reference theme tokens for themeable values

**Examples:** [Box.css.ts](components/Box/Box.css.ts) (simple), [Button.css.ts](components/Button/Button.css.ts) (variants), [Badge.css.ts](components/Badge/Badge.css.ts) (recipes)

#### 2. Create the React Component

Create `ComponentName.tsx`:

1. Add `CSSProps` to the component's props
2. Pass `useInlineStyle(css, style)` to the `style` prop
3. Pass `cx(recipeClass, className)` to the `className` prop
4. Set `displayName` to match the component name

**Examples:** [Box.tsx](components/Box/Box.tsx) (simple), [Button.tsx](components/Button/Button.tsx) (variants), [Badge.tsx](components/Badge/Badge.tsx) (polymorphic), [Text.tsx](components/Text/Text.tsx) (theme tokens)

Inside components, build on other Faency components (e.g. [TextField.tsx](components/TextField/TextField.tsx) uses `Field` and `Input`) or plain HTML elements.

#### 3. Add Stories

Add `ComponentName.stories.tsx` covering every variant. Run `yarn storybook` and toggle light/dark mode with Storybook's theme switcher to check colors and spacing in both themes.

#### 4. Write Tests

**REQUIRED:** Every component MUST have a `ComponentName.test.tsx` file.

**Required test coverage:**

- ✅ Basic rendering and element type
- ✅ All variant props
- ✅ Custom className
- ✅ Style prop
- ✅ CSS prop (with token processing)
- ✅ Style + CSS prop merging
- ✅ Polymorphic rendering (if applicable)
- ✅ Ref forwarding
- ✅ HTML attribute pass-through
- ✅ Accessibility (axe violations with jest-axe)
- ✅ Light/dark theme switching
- ✅ Variant prop types: a valid and an invalid (`@ts-expect-error`) line in [styles/componentVariantProps.test.tsx](styles/componentVariantProps.test.tsx)

**Important notes:**

- Use `unmount()` in loops to prevent "multiple elements found" errors
- Always wrap components in `FaencyProvider`
- For Radix-based components, use the correct role (e.g., `role="radio"` for ButtonSwitch items)

**Examples:** [Input.test.tsx](components/Input/Input.test.tsx) (gold standard), [Button.test.tsx](components/Button/Button.test.tsx), [Badge.test.tsx](components/Badge/Badge.test.tsx)

#### 5. Export the Component

See [Exports and Releases](#exports-and-releases).

---

## Exports and Releases

1. **Component barrel:** export the component, its parts and props types from the component's `index.ts` (see [`components/Button/index.ts`](components/Button/index.ts)):

   ```typescript
   export type { ButtonProps } from './Button';
   export { Button } from './Button';
   ```

2. **Root [index.ts](index.ts):** it uses explicit named exports (no `export *`), so add each new component, part and props type there too.

3. **Use a `feat:` commit** (e.g. `feat: popover`). There is no CHANGELOG.md: semantic-release builds the release notes and picks the version from conventional commits on `master`.

4. **Breaking changes:** a change to an existing component's API or styling that consumers must react to needs a major release (a `BREAKING CHANGE:` commit footer) and an entry in [BREAKING_CHANGES.md](BREAKING_CHANGES.md).

---

## Component Theme Tokens

Component theme tokens live in `ComponentName.theme.ts` (plain TypeScript, light and dark objects, e.g. `textLightTheme` / `textDarkTheme`) next to the component and are merged into the global themes. See [Text.theme.ts](components/Text/Text.theme.ts).

Values that depend on other runtime colors (e.g. `textInvalid` using the red scale) are set directly in [styles/themes.css.ts](styles/themes.css.ts) instead.

### Steps

1. **Create `ComponentName.theme.ts`** (see example above)

2. **Add the tokens to [styles/tokens.css.ts](styles/tokens.css.ts)** in the `colors` object (not nested)

3. **Merge into [styles/themes.css.ts](styles/themes.css.ts):**

   ```typescript
   import { badgeDarkTheme, badgeLightTheme } from '@/components/Badge/Badge.theme';

   const lightSemanticColors = {
     // ... other colors ...
     ...badgeLightTheme,
   };
   ```

4. **Use in component styles:** reference tokens from `tokens.colors` in your `.css.ts` file

---

## Common Patterns

### Using Design Tokens

Always use tokens from [styles/tokens.css.ts](styles/tokens.css.ts) for themeable values:

```tsx
// ✅ Good - uses theme tokens
backgroundColor: tokens.colors.background,

// ❌ Bad - hardcoded values won't adapt to theme
backgroundColor: '#ffffff',
```

### Polymorphic Components with `as` Prop

**⚠️ IMPORTANT:** All components should support the polymorphic `as` prop unless they have specific element requirements (form components such as Input, TextField, Textarea).

**Reference Implementation:** [`components/Badge/Badge.tsx`](components/Badge/Badge.tsx)

1. Import polymorphic types from [styles/polymorphic.ts](styles/polymorphic.ts)
2. Use `PolymorphicComponentProps<C, YourOwnProps>` for the props type
3. Cast the implementation to the `PolymorphicComponent` type

```tsx
<Badge as="a" href="/profile" variant="success">
  Link Badge
</Badge>
```

### Accessing Theme in Components

```tsx
import { useFaencyTheme } from '@/styles/themeContext';

const { colors, resolvedTheme } = useFaencyTheme();
```

### Using Shared Text Variants (DRY Pattern)

For Text-based components needing identical variant behavior, import from [styles/textVariants.css.ts](styles/textVariants.css.ts).

**Examples:** [Text.css.ts](components/Text/Text.css.ts), [Label.css.ts](components/Label/Label.css.ts), [Blockquote.css.ts](components/Blockquote/Blockquote.css.ts)

**Don't use** if the component needs custom variant behavior.

---

## Troubleshooting

### Theme Not Applied

Use theme tokens from [styles/tokens.css.ts](styles/tokens.css.ts) instead of hardcoded values, and make sure the tree is wrapped in `FaencyProvider`.

### CSS Prop Not Working

Follow the pattern in [Button.tsx](components/Button/Button.tsx):

1. Add `CSSProps` to the component's props
2. Destructure both `css` AND `style` props
3. Pass `useInlineStyle(css, style)` to the element's `style` prop

### TypeScript Errors

#### Variant props missing or not type-checked

Type variant props with `RecipeVariantProps` from [styles/recipeVariants.ts](styles/recipeVariants.ts), not `RecipeVariants` from `@vanilla-extract/recipes`:

```tsx
// ❌ Bad - includes undefined; `Omit<…, never>` or `extends` then silently drops every variant prop
type MyComponentVariants = RecipeVariants<typeof myComponentRecipe>;
interface MyComponentOwnProps extends Omit<MyComponentVariants, never>, CSSProps {}

// ✅ Good - numeric keys ('1', '2', ...) also accept numbers, e.g. size={2}
type MyComponentVariants = RecipeVariantProps<typeof myComponentRecipe>;
interface MyComponentOwnProps extends MyComponentVariants, CSSProps {}
```

Take the variant props out with `splitVariants` instead of listing them by hand. It reads the variant names from the recipe, so a variant added later reaches the class and never lands on the DOM. It also turns numbers into their string keys, since recipes match compound variants with `===` and `2` would not match `'2'`:

```tsx
({ as, className, css, style, ...rest }: MyComponentProps<C>, ref) => {
  const [variants, props] = splitVariants(myComponentRecipe, rest);
  const recipeClass = myComponentRecipe(variants);
```

When you call a recipe with hand-picked or defaulted values instead, pass the string key (`size: '2'`). Passing a number there is a type error, which `yarn typecheck` reports.

A broken variant type silently drops the variant props instead of failing. Add a valid line and an invalid `@ts-expect-error` line (e.g. `variant="nope"`) for each new component to [styles/componentVariantProps.test.tsx](styles/componentVariantProps.test.tsx), which `yarn typecheck` checks in CI.

#### Invalid selector error for child elements

**Problem:** `Invalid selector: &:not(:empty) > *` - vanilla-extract only allows `&` with pseudo-classes/elements in `style()`.

**Solution:** Use `globalStyle()` for child selectors:

```tsx
// ❌ Bad - causes error
const skeleton = style({
  selectors: { '&:not(:empty) > *': { visibility: 'hidden' } },
});

// ✅ Good - use globalStyle
const skeleton = style({
  selectors: { '&:not(:empty)': { maxWidth: 'fit-content' } },
});

globalStyle(`${skeleton}:not(:empty) > *`, { visibility: 'hidden' });
```

**Rule:** Use `globalStyle()` for: `& > div`, `& h1`, `& + &` (children/siblings). Use `style()` for: `&:hover`, `&::before` (self-targeting).

#### Props typed as `CSSProps` require `as any` in tests

**Root cause:** Should be `CSSProps['css']` not `CSSProps`. See [Textarea.tsx](components/Textarea/Textarea.tsx) for correct typing.

**Note:** `CSSProps` accepts both abbreviated (`p`, `m`) and full names (`padding`, `margin`).

#### `act()` warning with async event handlers

`Warning: The current testing environment is not configured to support act(...)` fires in React 18 when `setState` is called after an `await` inside an event handler and that microtask resolves _outside_ an active `act()`.

**Why it's tricky:** RTL's `act` sets `IS_REACT_ACT_ENVIRONMENT = true` for its duration, then **restores** the previous value (usually `undefined`). If an async handler like `await clipboard.writeText()` → `setState()` resolves after the act exits, `IS_REACT_ACT_ENVIRONMENT` is already `false` and React warns.

**Also:** `yarn test:ci` runs with `--silent` which hides `console.error` — always use `yarn test` to see real warnings.

**For regular click-then-assert tests** — use `waitFor` after the click. RTL's `waitFor` unsets `IS_REACT_ACT_ENVIRONMENT` during polling, which suppresses the warning:

```ts
await userEvent.click(button);
await waitFor(() => expect(button).toHaveTextContent('Copied!'));
```

**For fake-timer tests** (e.g. testing a timed state revert) — use `fireEvent.click` (synchronous) instead of `userEvent.click`, then drain the microtask queue with `await Promise.resolve()` inside `act`. Because `fireEvent` is synchronous, the clipboard Promise hasn't run yet when we hit the `await`, so it resolves _inside_ the act while `IS_REACT_ACT_ENVIRONMENT` is still `true`:

```ts
jest.useFakeTimers({ legacyFakeTimers: true }); // modern timers also fake queueMicrotask, which React 18 needs

await act(async () => {
  fireEvent.click(button);
  await Promise.resolve(); // drains clipboard Promise microtask inside act
});
expect(button).toHaveTextContent('Copied!');

act(() => jest.advanceTimersByTime(1500));
expect(button).toHaveTextContent('Copy');
```

Always add `afterEach(() => jest.useRealTimers())` so fake timers don't leak — `axe` uses `setTimeout` internally and will hang if timers are still faked from a previous test.

**What does NOT work:**

- Setting `global.IS_REACT_ACT_ENVIRONMENT = true` in `jest.setup.js` — RTL restores the flag after each act regardless
- `await act(async () => { await userEvent.click(button); await Promise.resolve() })` — `userEvent`'s internal async steps already process microtasks between events, so the Promise fires during the click, outside the window where the extra `Promise.resolve()` can help

### Build or Storybook Issues

- **Build errors**: Check [vite.config.ts](vite.config.ts) has `vanillaExtractPlugin()`
- **Theme not switching**: Verify [.storybook/preview.jsx](.storybook/preview.jsx) wraps stories in `FaencyProvider`

---

## Component Checklist

### 1. Code

- [ ] Create `ComponentName.css.ts` with styles and recipes (see [`Button.css.ts`](components/Button/Button.css.ts))
- [ ] Create `ComponentName.tsx` (see [`Button.tsx`](components/Button/Button.tsx))
- [ ] **REQUIRED:** Add `CSSProps` to the component's props
- [ ] **REQUIRED:** Merge `css` and `style` with `useInlineStyle(css, style)` and pass the result to the `style` prop
- [ ] **REQUIRED:** Combine the recipe class with the user's `className` using `cx(recipeClass, className)`
- [ ] Add `ComponentName.theme.ts` and register its tokens if the component needs its own theme tokens

### 2. Exports

- [ ] Export from the component's `index.ts` (see [`components/Button/index.ts`](components/Button/index.ts))
- [ ] Export from the root [`index.ts`](index.ts) (component, parts and every props type)
- [ ] Use a `feat:` conventional commit (release notes are generated by semantic-release)

### 3. Testing & Verification

- [ ] Add `ComponentName.stories.tsx` covering all variants
- [ ] Test light/dark theme switching in Storybook
- [ ] **REQUIRED:** Create `ComponentName.test.tsx` (see [`Input.test.tsx`](components/Input/Input.test.tsx)) with the [required coverage](#4-write-tests)
- [ ] Add variant prop type lines to [styles/componentVariantProps.test.tsx](styles/componentVariantProps.test.tsx)
- [ ] Run `yarn test`, `yarn typecheck`, `yarn lint` and `yarn build`

---

## Best Practices

- Use theme tokens, never hardcode themeable values
- Test both light and dark themes
- Keep existing component APIs stable; document any breaking change in [BREAKING_CHANGES.md](BREAKING_CHANGES.md)

### Critical: Include All Base Styles in Recipes

**⚠️ IMPORTANT:** When recipes have variants, include ALL base styles (font sizes, dimensions, etc.) in the recipe's base array, not in separate style constants.

**Why:** Split styles with conditional recipe classes will miss base styles when variants are used.

**Rule:** Put ALL styling in recipe base if the component has variants (see [Heading.css.ts](components/Heading/Heading.css.ts)).

---

## Reference: Build Configuration

Build system already configured in [vite.config.ts](vite.config.ts) - no action needed.

**Key settings:** `preserveModules: true` (tree-shaking), processes `.tsx` and `.css.ts`, outputs ESM/CJS, static CSS at build time.

---

## Additional Resources

- [vanilla-extract Documentation](https://vanilla-extract.style/)
- [vanilla-extract Recipes](https://vanilla-extract.style/documentation/packages/recipes/)
- [vanilla-extract Dynamic API](https://vanilla-extract.style/documentation/packages/dynamic/)
- [Breaking Changes](./BREAKING_CHANGES.md)
- [Project Guidelines](./CLAUDE.md)
