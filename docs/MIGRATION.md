# Migration Guide

## v13 → v14

v14 removes Stitches. In v13, the plain names (`Button`) were the Stitches components and the vanilla-extract versions had a `Vanilla` suffix (`ButtonVanilla`). In v14, the vanilla-extract components take over the plain names, and the `Vanilla` names and `@stitches/react` are gone.

How much work the upgrade takes depends on which components your app uses:

- **On the `*Vanilla` components:** mostly renaming imports, plus a few changes every app gets.
- **On the Stitches components:** the same, plus rewriting Stitches styles and the component APIs that changed.

### Checklist

Every app:

1. [Wrap the app in `FaencyProvider`](#theme-provider)
2. [Rename the `*Vanilla` imports](#renamed-exports) and replace the [removed exports](#removed-exports)
3. [Update the CSS import and the Vitest config](#css-imports)
4. [Replace the `bp1`–`bp4` breakpoints](#breakpoints)
5. [Check the visual changes](#visual-changes): line heights and state backgrounds changed for every app
6. [Check `css` props on interactive components](#the-css-prop): plain properties no longer override hover, focus and other states

Apps on the Stitches components, in addition:

7. [Replace `styled`, `css` and the other Stitches exports](#stitches-exports)
8. [Check the other `css` prop changes](#the-css-prop)
9. [Replace the Stitches variable names](#token-variables) (`var(--colors-primary)`, `--radii-button`…) and the [removed component tokens](#removed-exports)
10. [Replace `asChild` with `as`](#aschild-becomes-as)
11. [Rewrite `Select`](#select) for the Radix-based version
12. Apply the [component changes](#component-changes) for the components you use, and the [type changes](#type-changes)

The component changes compare v14 to the Stitches components. The `*Vanilla` components already had most of these APIs in v13, but check the sections for the components you use.

---

### Setup

#### Theme Provider

`FaencyProvider` is now the vanilla-extract theme provider (formerly `VanillaExtractThemeProvider`), and it is required at the app root: components that read the theme throw outside it. It applies the theme class to `document.body` and mounts the Radix Tooltip provider.

```tsx
import { FaencyProvider } from '@traefik-labs/faency';

<FaencyProvider defaultTheme="system" primaryColor="blue">
  <App />
</FaencyProvider>;
```

- `defaultTheme`: `"light"`, `"dark"` or `"system"` (default `"system"`)
- `forcedTheme`: `"light"` or `"dark"`, overrides the user preference
- `primaryColor`: `neon`, `blue`, `orange`, `red`, `green`, `deepBlue` or `grayBlue` (default `blue`). The v13 `primaryColor` took a Stitches token such as `$blue8` or any CSS color; it now takes one of these names.

To migrate:

1. Replace the v13 `FaencyProvider` (and any `VanillaExtractThemeProvider`) with a single `FaencyProvider` at the root
2. Remove the Stitches `darkTheme`/`lightTheme` classes from your root element: the provider sets the theme class
3. Replace `useColorScheme()` and `useVanillaExtractTheme()` with `useFaencyTheme()`

#### CSS Imports

In the ES module build, each component imports its own CSS file, so a bundler only includes the styles of the components you use. `import '@traefik-labs/faency/style.css'` is no longer needed with ESM. The CommonJS build has no CSS imports and still needs `style.css`.

Node can't load `.css` files, so tools that run the ES module build in Node without a bundler now fail with `Unknown file extension ".css"`. With Vitest, inline Faency:

```ts
// vite.config.ts
export default defineConfig({
  test: {
    server: { deps: { inline: ['@traefik-labs/faency'] } },
  },
});
```

To migrate:

1. With Vitest, inline `@traefik-labs/faency` as shown above
2. With server-side rendering, make sure your framework bundles `@traefik-labs/faency` instead of loading it as an external Node module, and replace `getCssText()` with a [`FaencyStyleSheet`](./USER_GUIDE.md#server-side-rendering)
3. Remove `import '@traefik-labs/faency/style.css'` from ESM apps, or keep it only if you need every style in one file; importing both loads the styles twice

Jest loads the CommonJS build by default and needs no change.

---

### Exports

#### Renamed Exports

- Every `*Vanilla` component and type loses the suffix: `ButtonVanilla` → `Button`, `ButtonVanillaProps` → `ButtonProps`
- `VanillaExtractThemeProvider` → `FaencyProvider`, `useVanillaExtractTheme` → `useFaencyTheme`
- `vanillaTokens` → `tokens`, `vanillaThemes` → `themes`, `vanillaDarkTheme` → `darkTheme`, `vanillaLightTheme` → `lightTheme`
- `BADGE_COLORS_VANILLA` → `BADGE_COLORS`

`darkTheme` and `lightTheme` are now the vanilla-extract theme classes, not Stitches theme functions.

#### Removed Exports

- `useColorScheme`: use `useFaencyTheme`
- `StyledContent` (the dialog content without the close button): use `<DialogContent noCloseIcon>`
- `panelStyles` → `<Panel>`, `overlayStyles` → `<Overlay>`
- `elevationVariants` moved to `@traefik-labs/faency/vanilla`. It now holds plain style objects (`backgroundColor` and `boxShadow` per level) for your `.css.ts` files, such as `style(elevationVariants[4])` for a third-party menu. For your own elements, use `<Elevation>` or `<Card elevation>`.
- Stitches component tokens, used as `$name` in `css` or as `--colors-name` overrides. Use the v14 token where there is one, otherwise the v13 value:

  | Token                         | v13 value (light / dark)                    | v14               |
  | ----------------------------- | ------------------------------------------- | ----------------- |
  | `selectFocusBg`               | `inputFocusBg`                              | `$inputFocusBg`   |
  | `accordionBackground`         | `white` / `$deepBlue2`                      | `$cardBackground` |
  | `linkBlueHoverTextDecoration` | `$blue11`                                   | `$blue11`         |
  | `cardBorder`                  | `$deepBlue3`                                | `$deepBlue3`      |
  | `cardGhostBackground`         | `$deepBlue2` / `$deepBlue1`                 |                   |
  | `cardShadow`                  | `rgba(0,0,0,.1)` / `transparent`            |                   |
  | `checkboxIndicatorDisabledBg` | primary color at 60% opacity / `$deepBlue1` |                   |
  | `radioDisabledBorder`         | `$deepBlue5` / `$deepBlue4`                 |                   |
  | `radioHoverBg`                | `transparent` / `$deepBlue3`                |                   |

  For a value that differs per mode, set it per theme class as in [Overriding Tokens](./USER_GUIDE.md#overriding-tokens), or pick it from `useFaencyTheme().resolvedTheme`. `@dark` / `@light` follow the system setting, not the app's theme. `buttonPrimaryBg` is kept: it defaults to `primary`, and overriding it changes the primary button without changing the brand color.

- Color tokens `background`, `foreground`, `muted`, `mutedForeground`, `card`, `cardForeground`, `popover`, `popoverForeground`, `border`, `input`, `accent`, `accentForeground`, `destructive`, `destructiveForeground` and `ring` (in `vanillaTokens`, `$background`-style `css` values and `useFaencyTheme().colors`): no component used them and their values weren't from the Faency palette. Use `contentBg`, `cardBackground`, `textSubtle`, `divider`, `focusOutline`, or a `tone*` token instead.
- `RowLink`, `rowLinkRowStyles`, `rowLinkTableStyles`: use the `href` prop on `Tr` / `AriaTr` to link a row. A `RowLink` placed in a cell becomes `linkCell` (that cell's index) and `linkOverlay={false}` (for `overlay={false}`). `linkAs` receives `href`, so wrap a link that takes `to`, such as react-router's:

  ```tsx
  // Before
  <AriaTr>
    <AriaTd>{status}</AriaTd>
    <AriaTd>
      <RowLink asChild overlay={false}>
        <Link to={url}>{name}</Link>
      </RowLink>
    </AriaTd>
  </AriaTr>;

  // After: defined outside render
  const RouterLink = forwardRef<HTMLAnchorElement, Omit<LinkProps, 'to'> & { href: string }>(
    ({ href, ...props }, ref) => <Link ref={ref} to={href} {...props} />,
  );

  <AriaTr href={url} linkCell={1} linkAs={RouterLink} linkOverlay={false}>
    <AriaTd>{status}</AriaTd>
    <AriaTd>{name}</AriaTd>
  </AriaTr>;
  ```

  With the overlay, the row's controls and Faency `Tooltip` triggers stay above the link, so tooltips open in a linked row. A click on a tooltip trigger that isn't a control, such as an icon, opens the row link. Raise other elements the pointer must reach with `position: relative` and `z-index: 2`.

---

### Styling

#### Stitches Exports

`styled`, `css`, `keyframes`, `createTheme`, `globalCss`, `getCssText`, `config` and the `VariantProps` type are removed. The `CSS` type is kept and now types the `css` prop.

Most `styled()` calls can become the [`css` prop](#the-css-prop), which still takes selectors, breakpoints and tokens:

```tsx
// Before
const Container = styled(Flex, { px: '$2', '&:hover': { c: '$primary' } });

// After
const Container = (props: ComponentProps<typeof Flex>) => (
  <Flex css={{ px: '$2', '&:hover': { c: '$primary' } }} {...props} />
);
```

For variants, shared classes or styles without a component, use the vanilla-extract functions in your app's `.css.ts` files with the values and helpers from `@traefik-labs/faency/vanilla`. Your app needs the vanilla-extract bundler plugin. See [Writing Your Own Styles](./USER_GUIDE.md#writing-your-own-styles).

| Stitches export                              | Replacement                                                                                                                                                                       |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styled(Component, styles)`                  | `style(styleRule(styles))` in a `.css.ts` file, passed as `className`; `variants` become a `recipe()`                                                                             |
| `css(styles)`                                | `style(styleRule(styles))`                                                                                                                                                        |
| `globalCss(rules)`                           | `globalStyleRules(rules).forEach(([selector, rule]) => globalStyle(selector, rule))`                                                                                              |
| `keyframes(frames)`                          | `keyframes(keyframesRule(frames))`                                                                                                                                                |
| `createTheme(…)`                             | `globalStyle` with `vars` on the theme class, see [Overriding Tokens](./USER_GUIDE.md#overriding-tokens) (vanilla-extract `createTheme(tokens, …)` needs a value for every token) |
| `lightTheme(primary)` / `darkTheme(primary)` | `FaencyProvider`, or the classes in `themes.light[primary]` / `themes.dark[primary]`                                                                                              |
| `getCssText()`                               | A [`FaencyStyleSheet`](./USER_GUIDE.md#server-side-rendering) for the `css` prop rules; the components' CSS ships with them (or in `style.css` for CommonJS)                      |
| `config.theme.colors.orange11`               | `tokens.colors.orange[11]` (CSS variable) or `lightColors.orange11` / `darkColors.orange11` (raw value)                                                                           |
| `config.theme.<scale>`                       | `tokens.<scale>`, such as `tokens.space[2]`                                                                                                                                       |
| `config.media`                               | `breakpoints`                                                                                                                                                                     |
| `config.utils`                               | Applied by `styleRule()`, `globalStyleRules()` and `keyframesRule()`                                                                                                              |
| `VariantProps<typeof Component>`             | `RecipeVariants<typeof recipe>` from `@vanilla-extract/recipes`, or `ComponentProps<typeof Component>`                                                                            |

```tsx
// Before
import { Flex, styled } from '@traefik-labs/faency';

const Container = styled(Flex, {
  px: '$2',
  bc: '$contentBg',
  '&:hover': { c: '$primary' },
});

// After: Container.css.ts
import { style } from '@vanilla-extract/css';
import { styleRule } from '@traefik-labs/faency/vanilla';

export const container = style(
  styleRule({ px: '$2', bc: '$contentBg', '&:hover': { c: '$primary' } }),
);

// After: Container.tsx
import { Flex } from '@traefik-labs/faency';

import { container } from './Container.css';

const Container = (props) => <Flex className={container} {...props} />;
```

`styleRule()` cannot style children (`'& > div'`, `'&:hover span'`): vanilla-extract requires a `style()` selector to target the element itself. Give those their own `globalStyle()`, as in the user guide example.

A Stitches `css()` class with child selectors, applied to an element you don't render (such as a third-party component's class names), can be ported unchanged with `globalStyleRules()`:

```ts
// Before
export const selectStyles = css({ '& .react-select__menu': { bc: '$04dp' } });

// After: in a .css.ts file
export const selectStyles = style({});
globalStyleRules({ [`.${selectStyles}`]: { '& .react-select__menu': { bc: '$04dp' } } }).forEach(
  ([selector, rule]) => globalStyle(selector, rule),
);
```

`styleRule()`, `globalStyleRules()` and `keyframesRule()` throw on an unknown token, so tokens removed in v14 fail the build instead of producing invalid CSS.

Breakpoints now always override the plain declarations of the same selector, as vanilla-extract writes `@media` rules last. With Stitches, a plain declaration written after a breakpoint won and made the breakpoint dead: `{ '@tablet': { color: 'red' }, color: 'blue' }` was blue everywhere, and is now red from 768px. Remove such dead breakpoints when migrating.

#### The `css` Prop

The `css` prop takes the same keys as before: properties, shorthands, tokens, selectors and breakpoints.

```tsx
<Box css={{ px: '$4', bc: '$blue6', '&:hover': { bc: '$blue8' }, '@tablet': { px: '$6' } }} />
```

It now becomes a rule in a `<style>` tag, written when the component first renders and matched through a custom property in the element's inline style (`--faency-…`). Tokens become CSS variables, also inside longer values such as `'1px solid $gray6'`, so token overrides apply.

Plain properties beat the component's base styles, but never its states, such as `:hover`, `:focus-visible`, `:disabled` or `[data-state=open]`. To change a state, write its selector: the selectors you write beat the component's own.

```tsx
// Blue at rest, the Button's own hover color on hover
<Button ghost variant="red" css={{ c: '$blue9' }} />

// Blue on hover too
<Button ghost variant="red" css={{ c: '$blue9', '&:hover': { c: '$blue9' } }} />
```

Most hover and pressed states are drawn as a `background-image` layer, so a `bc` set in `css` stays visible under them.

From the `*Vanilla` components, this changes `css` objects with plain properties only. They were inline styles, which also overrode the states: `css={{ bs: 'none' }}` removed the focus ring, and a `c` or `bc` kept its value on hover. Check `css` props on buttons, inputs and other interactive components, and add the state selectors where the old result was wanted.

The `style` prop stays inline: it beats `css` and every state. Pass values that change often, such as a measured width, through `style`, as each distinct `css` object adds a rule.

Other changes:

- Breakpoints always override the plain declarations of the same selector, as in vanilla-extract. With Stitches, `{ '@tablet': { color: 'red' }, color: 'blue' }` was blue everywhere; it is now red from 768px.
- A key that starts with `:` and has no `&` now applies to the element itself: `':hover'` is `'&:hover'`. In Stitches it was a descendant selector (`.c-x :hover`), so check keys such as `':before'` or `':first-child'` that relied on it, and write `'& :first-child'` to keep the old target. A key that contains `&`, such as `':focus > &'`, is used as written.
- Only the [breakpoints](#breakpoints), `@hover`, `@motion`, `@dark`, `@light` and `@media …` are supported. Other at-rules, such as `@supports`, log a warning outside production and the object falls back to inline styles.
- An unknown token, such as one removed in v14, is left as written and logs a warning outside production.
- In v13, the `*Vanilla` components' inline styles used fixed pixel values for `$space`, `$sizes` and `$radii`. They are now CSS variables, so token overrides such as `radii.button` apply to them.
- Each distinct object adds a rule that stays until the page unloads. Pass values that change often, such as a measured width, through `style`.
- With server rendering, every `css` prop style is missing until the page hydrates, unless you collect the rules with a [`FaencyStyleSheet`](./USER_GUIDE.md#server-side-rendering), as `getCssText()` did.

#### Token Variables

Stitches named its CSS variables after the tokens (`--colors-primary`, `--radii-button`). vanilla-extract generates the names at build time, so raw `var(--colors-primary)` values and plain-CSS overrides such as `--colors-buttonPrimaryText: …` no longer apply, without any error.

- In `css` and `styleRule()`, write the token instead: `'$primary'`, or `'1px solid $primary'`.
- In other code, use `tokens.colors.primary`, which is the `var(…)` reference.
- To override tokens, follow [Overriding Tokens](./USER_GUIDE.md#overriding-tokens): `globalStyle` on `body.${themes.<mode>.<primaryColor>}` with `vars`.

Search the app for `--colors-`, `--space-`, `--radii-`, `--sizes-` and `--fontSizes-`.

#### Breakpoints

`bp1`–`bp4` were ranges with a lower and an upper bound. They are replaced by breakpoints that apply from their width up, and by `mobile` for phones. This applies to the `@bp1`-style keys in `css` and `styleRule()`, and to `breakpoints.bp1` in `.css.ts` files.

| v13   | Range         | v14 key    | Applies       |
| ----- | ------------- | ---------- | ------------- |
|       |               | `@mobile`  | under 768px   |
| `bp1` | 520–899px     | `@tablet`  | 768px and up  |
| `bp2` | 900–1199px    | `@laptopS` | 1024px and up |
| `bp3` | 1200–1799px   | `@laptop`  | 1280px and up |
| `bp4` | 1800px and up | `@desktop` | 1440px and up |

The widths differ, so this is not a rename. For each breakpoint:

- Pick the v14 key by where the layout should change.
- Where a range style should stop at its upper bound, override it at the next breakpoint, or write the range with `@media`, such as `'@media (min-width: 768px) and (max-width: 1023.98px)'`.

`styleRule()` throws on `@bp1`–`@bp4`, and the `css` prop logs a warning and falls back to inline styles, naming the replacements. `breakpoints.bp1` in a `.css.ts` file is a TypeScript error.

The widths in pixels are exported as `breakpointWidths` from `@traefik-labs/faency/vanilla`, to build your own media queries or check the window size in code.

#### Responsive Variants

Variant props no longer accept responsive objects such as `size={{ '@initial': '1', '@bp2': '2' }}`. Pass a single value and switch it in your own code or stylesheet.

#### Components as Selectors

Components no longer expose a Stitches selector (`` `& ${Button}` ``, `.className`, `.selector`, `toString()`). Target your own class or a data attribute instead.

---

### Component Changes

#### `asChild` Becomes `as`

`asChild` is replaced by the polymorphic `as` prop. Move the child's props to the component and drop the wrapper element:

```tsx
// Before
<Badge asChild variant="success">
  <a href="/profile">Link Badge</a>
</Badge>

// After
<Badge as="a" href="/profile" variant="success">
  Link Badge
</Badge>
```

`as` also takes a component, and the Radix behavior of a trigger or item is applied to it:

```tsx
// Before
<PopoverTrigger asChild>
  <Button variant="primary">Open</Button>
</PopoverTrigger>

// After
<PopoverTrigger as={Button} variant="primary">
  Open
</PopoverTrigger>
```

These take `as` instead of `asChild`: Badge, Button, Label (no longer built on Radix `Label.Root`), DialogTrigger, DialogClosePrimitive, DialogTitle, DialogDescription, DialogOverlay, DropdownMenuTrigger, DropdownMenuItem, PopoverTrigger, PopoverClose, PopoverAnchor, TooltipTrigger, TabsTrigger, VisuallyHidden, and the NavigationMenu parts listed [below](#navigationmenu).

These no longer accept `asChild` at all: `DialogContent`, `DialogCloseIconButton`, `SidePanel`, `TooltipContent`, `TabsContainer`, `TabsList`, `TabsContent`, and the other DropdownMenu and Popover parts. The `TooltipContent` arrow is no longer wrapped in a `<div>`.

These no longer accept `as` and always render the matching element: `Ul`, `Ol`, `Li`, and the Table parts (`Table`, `Thead`, `Tbody`, `Tfoot`, `Tr`, `Th`, `Td`, `Caption`).

TypeScript limits of `as`:

- With `as` set to a union of tags, such as `as={isLabel ? 'label' : 'span'}`, props that only one of the tags accepts, like `htmlFor`, are rejected. Render each tag in its own branch.
- `React.ElementRef<typeof Link>` resolves to `unknown` for polymorphic components. Type the ref with the element instead, such as `HTMLAnchorElement`.

#### Select

In v13, `Select` wrapped the native `<select>`. In v14, it is a custom select built on [Radix Select](https://www.radix-ui.com/primitives/docs/components/select), with its own API.

|                | v13 `Select`                                 | v14 `Select`                                                             |
| -------------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| Options        | `<option>` children                          | `SelectItem` children                                                    |
| Option groups  | `<optgroup label="…">`                       | `SelectGroup` with a `SelectLabel`, and `SelectSeparator` between groups |
| Change handler | `onChange(event)`, read `event.target.value` | `onValueChange(value)`                                                   |
| Placeholder    | an `<option value="">`                       | the `placeholder` prop                                                   |
| Ref            | the `<select>` element                       | the trigger `<button>`                                                   |
| Several values | `multiple`                                   | not supported                                                            |
| On mobile      | the native picker of the device              | the Faency list                                                          |
| `cursor` prop  | accepted, but has no visible effect          | removed                                                                  |
| Width          | the wrapper `<div>` sized to its content     | `width: 100%`, also in a flex row                                        |

`name`, `required`, `disabled`, `value` and `defaultValue` work the same, and the select still submits its value with a form.

In a flex row, such as a toolbar or a page header, a select now fills the row and squeezes the items next to it. Add `css={{ width: 'auto' }}` to size it to its content again.

```tsx
// Before
<Select value={type} onChange={(event) => setType(event.target.value)}>
  <option value="">Pick a type</option>
  <optgroup label="Layer 7">
    <option value="http">HTTP</option>
  </optgroup>
  <option value="tcp">TCP</option>
</Select>

// After
<Select value={type} onValueChange={setType} placeholder="Pick a type">
  <SelectGroup>
    <SelectLabel>Layer 7</SelectLabel>
    <SelectItem value="http" description="Routes by host, path and headers">
      HTTP
    </SelectItem>
  </SelectGroup>
  <SelectSeparator />
  <SelectItem value="tcp">TCP</SelectItem>
</Select>
```

To migrate:

1. Replace each `<option>` with a `SelectItem`, and each `<optgroup>` with a `SelectGroup` holding a `SelectLabel`
2. Replace `onChange` with `onValueChange`, which receives the value instead of an event
3. Replace the empty `<option value="">` with the `placeholder` prop. An item's value can't be an empty string; set the value to `''` to show the placeholder again
4. Keep using the native select where you need `multiple`
5. With react-hook-form, `register` relies on the native change event and the `<select>` ref, so use a `Controller` instead:

```tsx
<Controller
  name="type"
  control={control}
  render={({ field }) => (
    <Select
      ref={field.ref}
      name={field.name}
      value={field.value}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
    >
      …
    </Select>
  )}
/>
```

#### AriaTr

`AriaTr` no longer accepts `asChild`. Use `href` (with `linkAs` for a router link component) to make a row a link.

```tsx
// Before
<AriaTr asChild>
  <a href="/item/1">…</a>
</AriaTr>

// After
<AriaTr href="/item/1">…</AriaTr>
<AriaTr href="/item/1" linkAs={RouterLink}>…</AriaTr>
```

`AriaTr` also throws in more cases: a row with a `fullColSpan` cell can no longer use `emptyFirstColumn` or `collapsedContent`, since those add cells next to it.

#### Avatar

Avatar no longer renders a wrapper `<div>`. `css`, `style`, `className` and `ref` all target the avatar element, and `width`, `height` and `position` passed through `css` are no longer overridden. Update selectors or tests that expected the wrapper, and drop any `width`/`height` from `css` that relied on being ignored.

#### Blockquote

Renders `<blockquote>` instead of `<span>`. Pass `as="span"` to keep the old element.

#### Button

- The button is `border-box`, whatever its `as` element. A v13 `Button` rendered `as` a non-button element, such as `as="div"`, was `content-box`, so its vertical padding added to its height. Add `css={{ boxSizing: 'content-box' }}` where that height was wanted.
- `state="waiting"` sets `aria-busy="true"`. Its class name is hashed, so check `aria-busy` in tests instead of the class.

#### Checkbox

|                                 | v13 `Checkbox`                         | v14 `Checkbox`                            |
| ------------------------------- | -------------------------------------- | ----------------------------------------- |
| `checked="indeterminate"`       | no box, shows a check mark             | filled like checked, shows a dash         |
| Focus ring                      | on any focus, including mouse clicks   | on keyboard focus only, also when checked |
| Invalid border on a focused box | hidden by the focus ring after a click | stays visible after a click               |
| Disabled checked icon (light)   | white, nearly invisible                | grey                                      |

No code change is needed. Where an app styled the indeterminate state itself, for example with a dash icon or a `css` prop on `[data-state=indeterminate]`, remove that styling.

#### DateTimePicker and DateTimePickerInput

|                             | v13                | v14                                                         |
| --------------------------- | ------------------ | ----------------------------------------------------------- |
| `inputProps` type           | not checked        | `InputProps`, without `css`, `onChange`, `type` and `value` |
| HTML attributes on the root | not passed through | passed to the root `div`                                    |

#### Flex

The `align` values `space-evenly`, `space-between` and `space-around` are removed. They were never valid for `align-items`, so only TypeScript is affected: delete them. The same applies to `Li`, which takes the Flex layout props.

#### Grid

`columns` takes a number or a numeric string, such as `columns={2}` or `columns="2"`. A `gridTemplateColumns` in `css` or in a class still overrides it, as with other variants.

#### Input and TextField

In Stitches, `className` and `style` landed on the inner `<input>`; now they land on the wrapper `<div>` (as `css` already did). Update selectors to target the wrapper, or use `& > input` in your stylesheet.

#### Link

`Link` shows its focus outline on keyboard focus only. No code change is needed.

#### Navigation

`NavigationItem` draws its hover, focus and active backgrounds on the item itself instead of on `::before` and `::after`, and takes any element or component in `as`.

|                                | v13 `NavigationItem`                                                   | v14 `NavigationItem`                                     |
| ------------------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| Hover, focus and active colors | two layers on `::before` and `::after`, drawn over the label and icons | `background-image` layers on the item, under its content |
| `as`                           | `'a'` or `'button'`                                                    | any element or component, e.g. a router `Link`           |
| `aria-current="page"`          | on an active item with `as="a"`                                        | on any active item that is not a `<button>`              |
| Active state in the DOM        | a generated class                                                      | a `data-active` attribute                                |
| Adornment and label wrappers   | `<div>`                                                                | `<span>`, valid inside a `<button>`                      |
| Focus background and ring      | on any focus, including mouse clicks                                   | on keyboard focus only                                   |

`NavigationDrawer` with `fullWidth` still squares the corners of its items, and now keeps their keyboard focus ring. `NavigationLink` always renders `a`; use `NavigationItem as={Link}` for a router link.

```tsx
// Before
<NavigationItem as="a" href="/settings" active>
  Settings
</NavigationItem>

// After
<NavigationItem as={Link} to="/settings" active>
  Settings
</NavigationItem>
```

```css
/* Before */
.myItem:hover::before {
  background-color: hotpink;
}
.myItem:hover::after {
  background-color: transparent;
}

/* After: `background` replaces both state layers at once */
.myItem:hover {
  background: hotpink;
}
.myItem[data-active] {
  background: hotpink;
}
```

To migrate:

1. Move styles that target `::before` or `::after` of an item to the item itself. Use the `background` shorthand to replace both layers at once
2. Target active items with `[data-active]` instead of the Stitches variant class
3. Wrapping a router link in `NavigationItem` is no longer needed: pass it to `as`
4. Change the base color with `background-color`, through `css` or `className`: the hover, focus and active layers stay on top of it. Avoid the `background` shorthand in `css`, which would remove them
5. Change a state color with `'&:hover'`, `'&:focus-visible'` or `'&[data-active]'` in `css`, or with a `className`. Retarget `:focus` rules to `:focus-visible`. A `className` rule for `:hover` or `:focus-visible` ties with the library's, so load it after Faency or make it more specific, e.g. `.sidebar .myItem:hover`

#### NavigationTree

`NavigationTreeItem` is built on `NavigationItem`, so the [Navigation changes](#navigation) apply to it too. It also changes how nesting and full width work.

|                                    | v13 `NavigationTree*`                                                                         | v14 `NavigationTree*`                                                                    |
| ---------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Depth in full width                | set by hand with `nestedChildrenLevel` on the parent item                                     | computed from the nesting; `nestedChildrenLevel` is removed                              |
| Full width highlight               | `::before`/`::after` pulled left by `nestedChildrenLevel × 20px`, content indented by padding | the item spans the whole row and indents its own content with `padding-left` by depth    |
| `NavigationTreeContainer` defaults | resets `fullWidth` to `false` and the icons to chevrons                                       | inherits `fullWidth` and the icons from the drawer or container around it                |
| Focus on expandable items          | no focus ring or background at all                                                            | ring and background on keyboard focus, like every item                                   |
| `onClick` on expandable items      | replaced by the toggle                                                                        | called after the toggle                                                                  |
| `aria-expanded`, `aria-controls`   | not set                                                                                       | set on expandable items                                                                  |
| `as`, `ref`                        | `as` limited to `'a'` or `'button'`, no `ref`                                                 | any element or component in `as`, `ref` forwarded to the item (also on drawer/container) |
| Label and subtitle wrappers        | `<div>`                                                                                       | `<span>`                                                                                 |

To migrate:

1. Remove `nestedChildrenLevel`
2. Where a `NavigationTreeContainer` sits in a `fullWidth` drawer and relied on being reset to `fullWidth={false}`, pass `fullWidth={false}` to it
3. In full width, a `css` or `style` `paddingLeft` on an item replaces its depth indent
4. An `onClick` on an expandable item now also runs on every toggle, so check it does nothing meant for leaf items only, such as navigating

#### NavigationMenu

The NavigationMenu parts that render an element take `as` instead of `asChild`, and the list styles apply to the menu's own list and items only.

|                                          | v13 `NavigationMenu*`                                          | v14 `NavigationMenu*`                              |
| ---------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| Trigger, Link                            | `asChild`                                                      | `as`, the Radix behavior lands on the `as` element |
| List, Item, Viewport, Indicator          | plain Radix parts: `asChild`, no `css`                         | `as` and `css`, no `asChild`                       |
| Root, Content                            | `asChild`                                                      | neither `as` nor `asChild`                         |
| List reset (no margin, padding, bullets) | every `ul` inside the menu, including lists inside the content | `NavigationMenuList` only                          |
| Inline, `position: relative` list item   | every `li` inside the menu                                     | `NavigationMenuItem` only                          |
| `elevation` on `NavigationMenuTrigger`   | accepted, no effect                                            | removed                                            |

```tsx
// Before
<NavigationMenuContent>
  <NavigationMenuLink asChild>
    <Link href="/docs">Docs</Link>
  </NavigationMenuLink>
  <NavigationMenuLink>
    <NavigationItem startAdornment={<GearIcon />}>Settings</NavigationItem>
  </NavigationMenuLink>
</NavigationMenuContent>

// After
<NavigationMenuContent>
  <NavigationMenuLink as={Link} href="/docs">
    Docs
  </NavigationMenuLink>
  <NavigationMenuLink as={NavigationLink} href="/settings" startAdornment={<GearIcon />}>
    Settings
  </NavigationMenuLink>
</NavigationMenuContent>
```

To migrate:

1. Replace `asChild` on Trigger, Link, List, Item, Viewport and Indicator with `as`, and move the child's props to the part
2. Remove `asChild` from the Root and Content
3. A navigation item inside a link (`<NavigationMenuLink><NavigationItem>`) rendered a `<button>` inside an `<a>`: use `as={NavigationLink}` with `href` instead
4. Add your own reset to plain `ul` and `li` placed inside the content if they relied on the menu's reset
5. Remove `elevation` from `NavigationMenuTrigger`

#### Paragraph

Paragraph only accepts `size`. The Text variants it used to forward (`weight`, `variant`, `gradient`, `transform`, `noWrap`) are gone. Use `css`/`className`, or wrap the content in `Text`.

Its larger text size now applies from 1024px up. It used to apply only between 900px and 1199px, and dropped back to the smaller size from 1200px.

#### Switch

|                   | v13 `Switch`                          | v14 `Switch`                |
| ----------------- | ------------------------------------- | --------------------------- |
| Outer margin      | `8px` (`$2`) at size `1`, none at `2` | none at any size            |
| Large thumb inset | `2px`                                 | `3px`, scaled like the size |
| Focus ring        | on any focus, including mouse clicks  | on keyboard focus only      |

Where a size `1` switch relied on its built-in margin, add `css={{ m: '$2' }}` or space it from its parent layout, e.g. a `Flex` with `gap`.

#### Type Changes

- Variant props accept their listed values only, as a number or a string (`size={3}` or `size="3"`), not any `number`. Type a variable passed to them from the component, such as `ComponentProps<typeof Text>['size']`.
- Polymorphic components type the props of their `as` element, such as `<Button as="a" href="…">`. Remove `as any` casts added for the Stitches types.

---

### Visual Changes

#### Line Heights

**Text** and **Blockquote** line height is `1.5` up to size `4`, `1.4` for sizes `5` to `8` and `1.25` from size `9`, instead of `1`, so text is taller even on one line. **Paragraph** uses `1.5` too (its sizes `1` and `2` keep their own). **Card** no longer sets `line-height: 1`, so its content inherits the surrounding line height. **Td** and **AriaTd** use `20px` instead of `16px`, so a single-line row is 4px taller. A `lineHeight` set through `css` still overrides it.

#### State Backgrounds

Hover and active backgrounds are drawn as `background-image` layers on the element itself, over its `background-color`, instead of on `::before` and `::after`.

Affected: `AccordionTrigger`, interactive `Badge`, `Button`, `ButtonSwitch`, `Card` (and so `Alert`), `Checkbox` hover, highlighted `Combobox` option, `DropdownMenuItem` and `SelectItem`, `IconButton`, interactive `Li`, `SegmentedControlItem` hover, `SelectTrigger`, interactive and active `Tr`, the wrapper of `Input` and `Textarea` (and so `TextField` and `DateTimePickerInput`).

|                         | Before                                          | After                                                                   |
| ----------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
| Hover and active colors | `::before`, plus a 5% primary tint on `::after` | `background-image` layers on the element                                |
| Primary tint            | `primary` at `opacity: 0.05`                    | the `primaryTint` theme token                                           |
| Invalid hover tint      | `inputInvalidBorder` at `opacity: 0.05`         | the `inputInvalidHoverTint` and `textareaInvalidHoverTint` theme tokens |
| Text over the state     | covered by the semi-transparent layer           | drawn above the background, unchanged color                             |
| Disabled invalid field  | red hover tint                                  | no hover, like any disabled field                                       |
| `Card` state outline    | on `::before`                                   | on the element                                                          |
| `Alert` ring            | inset `box-shadow` on `::before`                | inset `box-shadow` on the element, before the elevation shadow          |

Other effects:

- The `Input` and `Textarea` wrappers lose a `:focus-visible` background that never showed, since the wrapper cannot take focus. Their hover tint is drawn under the inner control, so it no longer shows while the browser autofills the field or while a ghost field is focused.
- On devices that can hover, `Button`, `IconButton`, interactive `Card` and interactive `Li` show their pressed color while held, where the hover color used to win. An interactive `Card` with `active` keeps its active look on hover, and its focus ring only shows for keyboard focus. The same goes for the interactive `Li` focus ring.
- In Firefox, the `DateTimePickerInput` patch over the native picker button follows the field: a red hover tint when invalid, and dimmed with no hover and no click when disabled. These states need `:has()` (Firefox 121 and later).
- An invalid `SelectTrigger` gets the same red hover tint as an invalid `Input`, from the new `selectInvalidHoverTint` theme token.
- The `Checkbox` and `SegmentedControlItem` hover, the highlighted `Combobox` option, `DropdownMenuItem` and `SelectItem`, and the `Tr` backgrounds are layers too, so a custom background no longer hides them. The interactive `Badge`, `Tr` and `SegmentedControlItem` hovers only apply on devices that can hover, and the `SegmentedControlItem` hover no longer fades in.
- A `box-shadow` set on an `Alert` through `css` or `className` replaces its ring too.
- `Button` still uses `::after` for the `waiting` stripes, which no longer fade while the button has keyboard focus.

To migrate:

1. Move overrides that target `::before` or `::after` of these components to the element itself
2. Change the base color with `background-color`, through `css` or `className`: the state layers stay on top of it. Avoid the `background` shorthand in `css`, which would remove them
3. Change a state color by setting `background-image` on `'&:hover'` or `'&:active'` in `css`, or with a `className`

#### Other Visual Changes

- **Button** `secondary` has a 1px border instead of 2px, like the other controls at rest, and it no longer changes when pressed (the pressed background shows the press). The focus border is still 2px. The **DateTimePicker** dividers, which match it, are 1px too
- **Panel** no longer has a box shadow (Dropdown and Popover set their own elevation, so they are unaffected)
- **Badge** `alphaBg` uses the `A3` color step instead of `A6`
- **Badge** interactive hover and active backgrounds are stronger (8% and 15% instead of 5% and 10%), and lighten instead of darken in dark mode
- **Alert** `gray` variant ring uses `gray9` (the neutral tone) instead of `slate9`
- **Button**, **ButtonSwitch** and **IconButton** show their hover state when any input can hover (`any-hover`), like the other components, instead of only when the primary input can. On a touchscreen laptop, hovering with the trackpad now shows it
