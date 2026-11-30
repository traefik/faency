# Breaking Changes for v14.0.0

This document lists the breaking changes in v14.0.0, where vanilla-extract replaces Stitches as the styling system, and how to migrate.

## Overview

v13.x exported the Stitches components under their plain names (`Button`) and the vanilla-extract versions with a `Vanilla` suffix (`ButtonVanilla`). v14.0.0 removes Stitches and the `@stitches/react` dependency: the vanilla-extract components take over the plain names, and the `Vanilla` names are gone.

If your app already uses the `*Vanilla` components, most of the upgrade is renaming imports. If it uses the Stitches components, the per-component changes below apply.

See [Upgrading to v14.0.0](#upgrading-to-v1400) for the steps.

---

## Component API Changes

### Polymorphic Components: `asChild` → `as` Prop

**Change:** `asChild` prop replaced with polymorphic `as` prop across all applicable components

**Before (v13):**

```tsx
import { Badge } from '@traefik-labs/faency';

<Badge asChild variant="success">
  <a href="/profile">Link Badge</a>
</Badge>;
```

**After (v14):**

```tsx
import { Badge } from '@traefik-labs/faency';

<Badge as="a" href="/profile" variant="success">
  Link Badge
</Badge>;
```

The same applies to the Radix-based parts that render an element. `as` also takes a component, and the Radix behavior is applied to it:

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

**Migration Guide:**

1. Replace `asChild` with `as="elementType"` (or `as={Component}`)
2. Move the child element's props to the component itself
3. Remove the wrapper element and move children to the component's children

**TypeScript limits of `as`:**

- With `as` set to a union of tags, such as `as={isLabel ? 'label' : 'span'}`, props that only one of the tags accepts, like `htmlFor`, are rejected. Render each tag in its own branch.
- `React.ElementRef<typeof Link>` resolves to `unknown` for polymorphic components. Type the ref with the element instead, such as `HTMLAnchorElement`.

**Affected:** Badge, Button, Label (no longer built on Radix `Label.Root`), DialogTrigger, DialogClosePrimitive, DialogTitle, DialogDescription, DialogOverlay, DropdownMenuTrigger, DropdownMenuItem, PopoverTrigger, PopoverClose, PopoverAnchor, NavigationMenuTrigger, NavigationMenuLink, NavigationMenuList, NavigationMenuItem, NavigationMenuViewport, NavigationMenuIndicator, TabsTrigger, VisuallyHidden. `DialogContent`, `SidePanel` and the other DropdownMenu, Popover, NavigationMenu and Tabs parts no longer accept `asChild` at all.

**Rationale:**

- More ergonomic API (no wrapper element needed)
- Better TypeScript support (element-specific props are typed correctly)
- Consistent polymorphic pattern across all components

**Impact:** Medium - Common pattern for components rendered as links or buttons

### Select: Native `<select>` → Radix Select

**Change:** In v13, `Select` wrapped the native `<select>`. In v14, it is a custom select built on [Radix Select](https://www.radix-ui.com/primitives/docs/components/select), with its own API.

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

`name`, `required`, `disabled`, `value` and `defaultValue` work the same, and the select still submits its value with a form.

**Before (v13):**

```tsx
<Select value={type} onChange={(event) => setType(event.target.value)}>
  <option value="">Pick a type</option>
  <optgroup label="Layer 7">
    <option value="http">HTTP</option>
  </optgroup>
  <option value="tcp">TCP</option>
</Select>
```

**After (v14):**

```tsx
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

**Migration Guide:**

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

**Rationale:**

- The open list matches the Faency styles in every browser
- Items can hold rich content, such as badges and descriptions
- Consistent with the other Radix-based components

**Impact:** Medium - Every `Select` needs its options and change handler rewritten

### Switch: Spacing and Focus Ring

**Change:** `Switch` drops the outer margin of the v13 `Switch` and fixes two styling inconsistencies.

|                   | v13 `Switch`                          | v14 `Switch`                |
| ----------------- | ------------------------------------- | --------------------------- |
| Outer margin      | `8px` (`$2`) at size `1`, none at `2` | none at any size            |
| Large thumb inset | `2px`                                 | `3px`, scaled like the size |
| Focus ring        | on any focus, including mouse clicks  | on keyboard focus only      |

**Before (v13):**

```tsx
<Switch />
```

**After (v14):**

```tsx
<Switch css={{ m: '$2' }} />
```

**Migration Guide:**

1. Where a size `1` switch relied on its built-in margin, add `css={{ m: '$2' }}` or space it from its parent layout, e.g. a `Flex` with `gap`

**Rationale:**

- Components should not add space outside their own box, and the margin applied to one size only

**Impact:** Low - Layouts with a default-size switch get 8px tighter around it

### AriaTr: `asChild` Removed

**Change:** `AriaTr` no longer accepts `asChild`. Use `href` (with `linkAs` for a router link component) to make a row a link.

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

**Impact:** Low

### Dialog: `StyledContent` Removed

**Change:** `StyledContent` (the dialog content without the close button) is no longer exported. `DialogContent` takes `noCloseIcon` instead.

```tsx
// Before
<StyledContent>…</StyledContent>

// After
<DialogContent noCloseIcon>…</DialogContent>
```

**Impact:** Low

### Components That Lost the `as` Prop

In v13 these components accepted `as`. They now render fixed elements:

- **Ul, Ol, Li** - always `ul`, `ol`, `li`
- **Table parts** (`Table`, `Thead`, `Tbody`, `Tfoot`, `Tr`, `Th`, `Td`, `Caption`) - always the matching table element

**Migration:** Use the semantic element the component renders, or wrap it.

### Changed Default Elements

- **Blockquote** - renders `<blockquote>` instead of `<span>`. Pass `as="span"` to keep the old element.

### Paragraph: Text Variants Removed

**Change:** Paragraph only accepts `size`. The Text variants it used to forward (`weight`, `variant`, `gradient`, `transform`, `noWrap`) are gone.

**Migration:** Use `css`/`className`, or wrap the content in `Text`.

### Flex: `align` Values Removed

The `align` values `space-evenly`, `space-between` and `space-around` are removed. They were never valid for `align-items`, so only TypeScript is affected: delete them.

The same applies to `Li`, which takes the Flex layout props.

### Input and TextField: `className` and `style` Target the Wrapper

**Change:** In Stitches, `className` and `style` landed on the inner `<input>`; now they land on the wrapper `<div>` (as `css` already did).

**Migration:** Update selectors to target the wrapper, or use `& > input` in your stylesheet.

### Avatar: Wrapper `<div>` Removed

**Change:** Avatar no longer renders a wrapper `<div>` around the avatar. `css`, `style`, `className` and `ref` all target the avatar element, and `width`, `height` and `position` passed through `css` are no longer overridden.

**Migration:** Update selectors or tests that expected the wrapper, and drop any `width`/`height` from `css` that relied on being ignored.

### Removed Style Exports

- `panelStyles` → use `<Panel>`
- `elevationVariants` → use `<Elevation>` or `<Card elevation>`
- `overlayStyles` → use `<Overlay>`

### Visual Changes

- **Panel** no longer has a box shadow (Dropdown and Popover set their own elevation, so they are unaffected)
- **Badge** `alphaBg` uses the `A3` color step instead of `A6`
- **Badge** interactive hover and active backgrounds are stronger (8% and 15% instead of 5% and 10%), and lighten instead of darken in dark mode
- **Alert** `gray` variant ring uses `gray9` (the neutral tone) instead of `slate9`
- **Text** and **Blockquote** line height is `1.5` up to size `4`, `1.4` for sizes `5` to `8` and `1.25` from size `9`, instead of `1`, so text is taller even on one line. **Paragraph** uses `1.5` too (its sizes `1` and `2` keep their own). **Card** no longer sets `line-height: 1`, so its content inherits the surrounding line height. **Td** and **AriaTd** use `20px` instead of `16px`, so a single-line row is 4px taller. A `lineHeight` set through `css` still overrides it

---

### Checkbox: Indeterminate State, Focus Ring and Disabled Icon

**Change:** `Checkbox` styles the indeterminate state and changes when its focus ring shows and how a disabled checked box looks.

|                                 | v13 `Checkbox`                         | v14 `Checkbox`                            |
| ------------------------------- | -------------------------------------- | ----------------------------------------- |
| `checked="indeterminate"`       | no box, shows a check mark             | filled like checked, shows a dash         |
| Focus ring                      | on any focus, including mouse clicks   | on keyboard focus only, also when checked |
| Invalid border on a focused box | hidden by the focus ring after a click | stays visible after a click               |
| Disabled checked icon (light)   | white, nearly invisible                | grey                                      |

**Migration Guide:**

1. No code change is needed
2. Where an app styled the indeterminate state itself, for example with a dash icon or a `css` prop on `[data-state=indeterminate]`, remove that styling

**Rationale:**

- The indeterminate state is part of the Radix Checkbox API, but the Stitches version rendered it as a checked box with no border
- Matches the keyboard-only focus ring of `Switch` and `Radio`
- A disabled checked box should still show that it is checked

**Impact:** Low - Visual only, the API is unchanged

---

### DateTimePicker and DateTimePickerInput: Inline CSS

**Change:** The `css`-style props of both components apply inline styles only, and the input's `inputProps` are typed.

|                                | v13                                      | v14                                                         |
| ------------------------------ | ---------------------------------------- | ----------------------------------------------------------- |
| `css`, `inputCSS`, `pickerCSS` | Stitches CSS, including nested selectors | inline styles only, no nested selectors such as `& input`   |
| `inputProps` type              | not checked                              | `InputProps`, without `css`, `onChange`, `type` and `value` |
| HTML attributes on the root    | not passed through                       | passed to the root `div`                                    |

**Before (v13):**

```tsx
<DateTimePickerInput inputCSS={{ '& input': { fontFamily: '$mono' } }} />
```

**After (v14):**

```ts
// DateTimePickerInput.css.ts
import { globalStyle, style } from '@vanilla-extract/css';

export const monoInput = style({});

// inputProps.className lands on the input's wrapper, so target the <input> inside it.
globalStyle(`${monoInput} input`, { fontFamily: 'monospace' });
```

```tsx
<DateTimePickerInput inputProps={{ className: monoInput }} />
```

**Migration Guide:**

1. Move nested selectors from `css`, `inputCSS` and `pickerCSS` into a class name passed through `className` or `inputProps.className`

**Rationale:**

- Vanilla Extract styles are generated at build time, so runtime `css` props cannot hold selectors

**Impact:** Low - Only code using nested selectors in the `css` props needs changes

---

### Navigation: Item Backgrounds, `as` and Active State

**Change:** `NavigationItem` draws its hover, focus and active backgrounds on the item itself instead of on `::before` and `::after`, and takes any element or component in `as`.

|                                | v13 `NavigationItem`                                                   | v14 `NavigationItem`                                     |
| ------------------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| Hover, focus and active colors | two layers on `::before` and `::after`, drawn over the label and icons | `background-image` layers on the item, under its content |
| `as`                           | `'a'` or `'button'`                                                    | any element or component, e.g. a router `Link`           |
| `aria-current="page"`          | on an active item with `as="a"`                                        | on any active item that is not a `<button>`              |
| Active state in the DOM        | a generated class                                                      | a `data-active` attribute                                |
| Adornment and label wrappers   | `<div>`                                                                | `<span>`, valid inside a `<button>`                      |
| Focus background and ring      | on any focus, including mouse clicks                                   | on keyboard focus only                                   |

`NavigationDrawer` with `fullWidth` still squares the corners of its items, and now keeps their keyboard focus ring.

**Before (v13):**

```tsx
<NavigationItem as="a" href="/settings" active>
  Settings
</NavigationItem>
```

```css
.myItem:hover::before {
  background-color: hotpink;
}
.myItem:hover::after {
  background-color: transparent;
}
```

**After (v14):**

```tsx
<NavigationItem as={Link} to="/settings" active>
  Settings
</NavigationItem>
```

```css
/* `background` replaces both state layers at once */
.myItem:hover {
  background: hotpink;
}
.myItem[data-active] {
  background: hotpink;
}
```

**Migration Guide:**

1. Move styles that target `::before` or `::after` of an item to the item itself. Use the `background` shorthand to replace both layers at once
2. Target active items with `[data-active]` instead of the Stitches variant class
3. Wrapping a router link in `NavigationItem` is no longer needed: pass it to `as`
4. Change the base color with `background-color`, through `css` or `className`: the hover, focus and active layers stay on top of it. Avoid the `background` shorthand in `css`, which would remove them
5. Change a state color with a `className` that targets `:hover`, `:focus-visible` or `[data-active]`, since `css` cannot target states. Retarget `:focus` rules to `:focus-visible`. A `:hover` or `:focus-visible` rule ties with the library's, so load it after Faency or make it more specific, e.g. `.sidebar .myItem:hover`

**Rationale:**

- Overriding a color takes one rule on the item, without knowing its internal layers
- Routing libraries work without a wrapper

**Impact:** Low - Only apps that style the item pseudo-elements or relied on `as` being limited to `a` and `button`

---

### NavigationTree: Depth, Full Width and Focus

**Change:** `NavigationTreeItem` is built on `NavigationItem`, so the [Navigation changes](#navigation-item-backgrounds-as-and-active-state) apply to it too. It also changes how nesting and full width work.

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

**Before (v13):**

```tsx
<NavigationTreeDrawer fullWidth>
  <NavigationTreeItem label="Two">
    <NavigationTreeItem label="Two.Two" nestedChildrenLevel={2}>
      <NavigationTreeItem label="Two.Two.One" />
    </NavigationTreeItem>
  </NavigationTreeItem>
</NavigationTreeDrawer>
```

**After (v14):**

```tsx
<NavigationTreeDrawer fullWidth>
  <NavigationTreeItem label="Two">
    <NavigationTreeItem label="Two.Two">
      <NavigationTreeItem label="Two.Two.One" />
    </NavigationTreeItem>
  </NavigationTreeItem>
</NavigationTreeDrawer>
```

**Migration Guide:**

1. Remove `nestedChildrenLevel`
2. Where a `NavigationTreeContainer` sits in a `fullWidth` drawer and relied on being reset to `fullWidth={false}`, pass `fullWidth={false}` to it
3. In full width, a `css` or `style` `paddingLeft` on an item replaces its depth indent

**Rationale:**

- A wrong `nestedChildrenLevel` left the highlight short of the drawer edge
- Keyboard users can see which expandable item has focus, and screen readers announce whether it is open and what it controls

**Impact:** Low - Remove `nestedChildrenLevel`. An `onClick` on an expandable item now also runs on every toggle, so check it does nothing meant for leaf items only, such as navigating. The rest is visual or additive

---

### NavigationMenu: `as` on Every Part and Scoped List Styles

**Change:** The NavigationMenu parts that render an element take `as` instead of `asChild`, and the list styles apply to the menu's own list and items only.

|                                          | v13 `NavigationMenu*`                                          | v14 `NavigationMenu*`                              |
| ---------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| Trigger, Link                            | `asChild`                                                      | `as`, the Radix behavior lands on the `as` element |
| List, Item, Viewport, Indicator          | plain Radix parts: `asChild`, no `css`                         | `as` and `css`, no `asChild`                       |
| Root, Content                            | `asChild`                                                      | neither `as` nor `asChild`                         |
| List reset (no margin, padding, bullets) | every `ul` inside the menu, including lists inside the content | `NavigationMenuList` only                          |
| Inline, `position: relative` list item   | every `li` inside the menu                                     | `NavigationMenuItem` only                          |
| `elevation` on `NavigationMenuTrigger`   | accepted, no effect                                            | removed                                            |

**Before (v13):**

```tsx
<NavigationMenuContent>
  <NavigationMenuLink asChild>
    <Link href="/docs">Docs</Link>
  </NavigationMenuLink>
  <NavigationMenuLink>
    <NavigationItem startAdornment={<GearIcon />}>Settings</NavigationItem>
  </NavigationMenuLink>
</NavigationMenuContent>
```

**After (v14):**

```tsx
<NavigationMenuContent>
  <NavigationMenuLink as={Link} href="/docs">
    Docs
  </NavigationMenuLink>
  <NavigationMenuLink as={NavigationLink} href="/settings" startAdornment={<GearIcon />}>
    Settings
  </NavigationMenuLink>
</NavigationMenuContent>
```

**Migration Guide:**

1. Replace `asChild` on Trigger, Link, List, Item, Viewport and Indicator with `as`, and move the child's props to the part
2. Remove `asChild` from the Root and Content
3. A navigation item inside a link (`<NavigationMenuLink><NavigationItem>`) rendered a `<button>` inside an `<a>`: use `as={NavigationLink}` with `href` instead
4. Add your own reset to plain `ul` and `li` placed inside the content if they relied on the menu's reset
5. Remove `elevation` from `NavigationMenuTrigger`

**Rationale:**

- Same `as` API as the other Radix-based components
- Lists inside the content keep their normal styling

**Impact:** Low - Only code using `asChild` on the parts, or plain lists inside the content

---

### Link: Keyboard-Only Focus Ring

**Change:** `Link` shows its focus outline on keyboard focus only.

|               | v13 `Link`                           | v14 `Link`             |
| ------------- | ------------------------------------ | ---------------------- |
| Focus outline | on any focus, including mouse clicks | on keyboard focus only |

**Migration Guide:**

1. No code change is needed

**Rationale:**

- Matches the keyboard-only focus ring of `Checkbox`, `Switch` and `Radio`

**Impact:** Low - Visual only, the API is unchanged

---

### State Backgrounds: Layers Instead of Pseudo-Elements

**Change:** Hover and active backgrounds are drawn as `background-image` layers on the element itself, over its `background-color`, instead of on `::before` and `::after`.

**Affected:** `AccordionTrigger`, interactive `Badge`, `Button`, `ButtonSwitch`, `Card` (and so `Alert`), `Checkbox` hover, highlighted `Combobox` option, `DropdownMenuItem` and `SelectItem`, `IconButton`, interactive `Li`, `SegmentedControlItem` hover, `SelectTrigger`, interactive and active `Tr`, the wrapper of `Input` and `Textarea` (and so `TextField` and `DateTimePickerInput`)

|                         | Before                                          | After                                                                   |
| ----------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
| Hover and active colors | `::before`, plus a 5% primary tint on `::after` | `background-image` layers on the element                                |
| Primary tint            | `primary` at `opacity: 0.05`                    | the `primaryTint` theme token                                           |
| Invalid hover tint      | `inputInvalidBorder` at `opacity: 0.05`         | the `inputInvalidHoverTint` and `textareaInvalidHoverTint` theme tokens |
| Text over the state     | covered by the semi-transparent layer           | drawn above the background, unchanged color                             |
| Disabled invalid field  | red hover tint                                  | no hover, like any disabled field                                       |
| `Card` state outline    | on `::before`                                   | on the element                                                          |
| `Alert` ring            | inset `box-shadow` on `::before`                | inset `box-shadow` on the element, before the elevation shadow          |

The `Input` and `Textarea` wrappers also lose a `:focus-visible` background that never showed, since the wrapper cannot take focus. Their hover tint is now drawn under the inner control, so it no longer shows while the browser autofills the field or while a ghost field is focused, both of which paint an opaque background on the control.

On devices that can hover, `Button`, `IconButton`, interactive `Card` and interactive `Li` now show their pressed color while held, where the hover color used to win. An interactive `Card` with `active` keeps its active look on hover, and its focus ring only shows for keyboard focus (`:focus-visible`), so a mouse click no longer leaves it. The same goes for the interactive `Li` focus ring.

In Firefox, the `DateTimePickerInput` patch over the native picker button follows the field: a red hover tint when invalid, and dimmed with no hover and no click when disabled. These states need `:has()` (Firefox 121 and later).

An invalid `SelectTrigger` now gets the same red hover tint as an invalid `Input`, from the new `selectInvalidHoverTint` theme token, instead of the primary tint.

The `Checkbox` and `SegmentedControlItem` hover, the highlighted `Combobox` option, `DropdownMenuItem` and `SelectItem`, and the interactive and active `Tr` backgrounds were a `background-color` and are now layers too, so a custom background no longer hides them. The interactive `Badge`, `Tr` and `SegmentedControlItem` hovers now only apply on devices that can hover, and the `SegmentedControlItem` hover no longer fades in.

A `box-shadow` set on an `Alert` through `css` or `className` now replaces its ring too.

`Button` still uses `::after` for the `waiting` stripes, which no longer fade while the button has keyboard focus.

**Migration Guide:**

1. Move overrides that target `::before` or `::after` of these components to the element itself
2. Change the base color with `background-color`, through `css` or `className`: the state layers stay on top of it. Avoid the `background` shorthand in `css`, which would remove them
3. Change a state color with a `className` that sets `background-image` on `:hover` or `:active`, since `css` cannot target states

**Rationale:**

- A custom base color keeps the hover and active states
- Overriding a state is one rule on the element, not on an internal pseudo-element
- Frees `::before` and `::after` for consumers

**Impact:** Low - Visual only, unless an app styles these pseudo-elements

---

## Components Supporting Polymorphic `as` Prop

### Layout Components

- ✅ **Box** - default: `div`
- ✅ **Container** - default: `div`
- ✅ **Flex** - default: `div`
- ✅ **Grid** - default: `div`
- ✅ **Panel** - default: `div`
- ✅ **Elevation** - default: `div`
- ✅ **Overlay** - default: `div`
- ✅ **Card** - default: `button` when `interactive`, otherwise `div`
- ✅ **Alert** - same defaults as Card
- ✅ **Skeleton** - default: `div`
- ✅ **Image** - default: `img`

### Typography Components

- ✅ **Text** - default: `span`
- ✅ **H1–H6** - default: the matching heading element
- ✅ **Paragraph** - default: `p`
- ✅ **Blockquote** - default: `blockquote`
- ✅ **Label** - default: `label`
- ✅ **VisuallyHidden** - default: `span`, keeps the hiding styles on the `as` element
- ✅ **Link** - default: `a`, e.g. `as={RouterLink}`

### Interactive Components

- ✅ **Badge** - default: `button` when `interactive`, otherwise `span`
- ✅ **Button** - default: `button`
- ✅ **IconButton** - default: `button`
- ✅ **Bubble** - default: `div`
- ✅ **ButtonSwitch** (Container & Item) - conditional rendering, see below
- ✅ **DropdownMenuTrigger** - default: `button`, keeps the Radix trigger behavior on the `as` element
- ✅ **DropdownMenuItem** - default: `div`, keeps the Radix menu item behavior on the `as` element
  - The other DropdownMenu parts take neither `as` nor `asChild`
- ✅ **PopoverTrigger** / **PopoverClose** - default: `button`, keeps the Radix behavior on the `as` element
- ✅ **PopoverAnchor** - default: `div`
  - `PopoverContent` takes neither `as` nor `asChild`
- ✅ **TooltipTrigger** - default: `button`, keeps the Radix trigger behavior on the `as` element
  - `TooltipContent` takes neither `as` nor `asChild`, and its arrow is no longer wrapped in a `<div>`
- ✅ **DialogTrigger** / **DialogClosePrimitive** - default: `button`, keeps the Radix behavior on the `as` element
- ✅ **DialogTitle** - default: `h2`; **DialogDescription** - default: `p`; **DialogOverlay** - default: `div`
  - `DialogContent` and `DialogCloseIconButton` take neither `as` nor `asChild`
- ✅ **TabsTrigger** - default: `button`, keeps the Radix tab behavior on the `as` element
  - `TabsContainer`, `TabsList` and `TabsContent` take neither `as` nor `asChild`
- ✅ **NavigationContainer** - default: `div`
- ✅ **NavigationDrawer** - default: `nav`
- ✅ **NavigationItem** - default: `button`, adds `type="button"` only when it renders a `<button>`
  - `NavigationLink` always renders `a`; use `NavigationItem as={Link}` for a router link
- ✅ **NavigationTreeContainer** - default: `div`
- ✅ **NavigationTreeDrawer** - default: `nav`
- ✅ **NavigationTreeItem** - default: `button`, passed to its `NavigationItem`
- ✅ **NavigationMenuTrigger** - default: `button`, keeps the Radix trigger behavior on the `as` element
- ✅ **NavigationMenuLink** - default: `a`, keeps the Radix link behavior on the `as` element
- ✅ **NavigationMenuList** / **NavigationMenuItem** - default: `ul` / `li`
- ✅ **NavigationMenuViewport** / **NavigationMenuIndicator** - default: `div`
  - `NavigationMenu` (root) and `NavigationMenuContent` take neither `as` nor `asChild`

---

## Components NOT Supporting Polymorphic `as` Prop

### Form Components

These components do not support the `as` prop because the actual form elements must remain fixed for proper functionality and browser compatibility:

- ❌ **Input** - Wrapper is fixed `div`, input element cannot be changed
- ❌ **TextField** - Built on `Field` and `Input`, input element cannot be changed
- ❌ **Textarea** - Wrapper is fixed `div`, textarea element cannot be changed
- ❌ **DateTimePicker** - Fixed widget, root is a `div`
- ❌ **DateTimePickerInput** - Wrapper is fixed `div`, input element cannot be changed

### Fixed-Element Components

- ❌ **Ul, Ol, Li** and **Table parts** - see [Components That Lost the `as` Prop](#components-that-lost-the-as-prop)
- ❌ **AriaTable parts**, **Avatar**, **CodeBlock**, **Field**, **AccessibleIcon**

---

## Special Implementation Notes

### ButtonSwitch Conditional Rendering

ButtonSwitch uses a special conditional rendering pattern:

- **Without `as` prop:** Uses Radix UI primitives (`ToggleGroup.Root` and `ToggleGroup.Item`) for full Radix functionality
- **With `as` prop:** Renders as custom elements with appropriate ARIA roles
  - Container: `role="group"`
  - Item: `role="radio"`

**Important:** When using `as` prop on ButtonSwitch container, you must also use `as` prop on items to avoid Radix context errors.

```tsx
// ✅ Correct - both use `as` prop
<ButtonSwitchContainer as="nav">
  <ButtonSwitchItem as="a" value="1" href="/home">Home</ButtonSwitchItem>
  <ButtonSwitchItem as="a" value="2" href="/about">About</ButtonSwitchItem>
</ButtonSwitchContainer>

// ❌ Wrong - mixing will cause Radix context errors
<ButtonSwitchContainer as="nav">
  <ButtonSwitchItem value="1">Home</ButtonSwitchItem> {/* Missing `as` */}
</ButtonSwitchContainer>
```

### Card Smart Defaults

Card component has intelligent default element selection:

- `interactive={true}` → defaults to `<button>`
- `interactive={false}` or not set → defaults to `<div>`
- `as` prop always overrides the default

```tsx
// Renders as <button>
<Card interactive>Click me</Card>

// Renders as <div>
<Card>Static content</Card>

// Renders as <section> (overrides interactive default)
<Card as="section" interactive>Custom element</Card>
```

---

## Provider Changes

### Theme Provider Requirement

**Change:** `FaencyProvider` is now the vanilla-extract theme provider (formerly `VanillaExtractThemeProvider`), and it is required at the app root: components that read the theme throw outside it. It applies the theme class to `document.body` and mounts the Radix Tooltip provider.

```tsx
import { FaencyProvider } from '@traefik-labs/faency';

<FaencyProvider defaultTheme="system" primaryColor="blue">
  <App />
</FaencyProvider>;
```

**Props:**

- `defaultTheme`: `"light"`, `"dark"` or `"system"` (default `"system"`)
- `forcedTheme`: `"light"` or `"dark"`, overrides the user preference
- `primaryColor`: `neon`, `blue`, `orange`, `red`, `green`, `deepBlue` or `grayBlue` (default `blue`). The v13 `primaryColor` took a Stitches token such as `$blue8` or any CSS color; it now takes one of these names.

**Migration:**

- Replace the v13 `FaencyProvider` (and any `VanillaExtractThemeProvider`) with a single `FaencyProvider` at the root.
- Remove the Stitches `darkTheme`/`lightTheme` classes from your root element: the provider sets the theme class.
- Replace `useColorScheme()` and `useVanillaExtractTheme()` with `useFaencyTheme()`.

**Impact:** High - Required for all users

---

---

## Styling System Changes

### CSS Prop Processing

**Change:** The `css` prop is now converted to inline styles at runtime instead of a generated class. Plain properties and whole-value tokens keep working:

```tsx
<Badge css={{ px: '$4', py: '$6', bc: '$blue6' }} />
<Badge css={{ padding: '$4', backgroundColor: '$blue6' }} />
```

**No longer supported in `css`:**

- Nested selectors and pseudo-classes/elements (`'&:hover'`, `'& > *'`, `'&::before'`)
- Media keys (`@bp1`–`@bp4`, `@hover`, `@motion`, `@dark`, `@light`)

  TypeScript rejects keys starting with `&`, `@` or `:`, and outside production the `css` prop logs a warning for each one it ignores, and for any other nested object.

The following are not flagged and are left as-is:

- Tokens inside a longer value (`'1px solid $gray6'`, `'$2 $3'`, `'calc($2 + 4px)'`, `'-$2'`)
- Scale-prefixed tokens (`'$colors$primary'`) and locals (`$$var`)
- Vendor prefixes added by Stitches utils (`userSelect`, `appearance`, `backgroundClip`)

**Specificity:** `css` values are inline styles, so a stylesheet class can't override them without `!important`.

**Migration:** Move selectors, media queries and compound values into a `className` backed by your own stylesheet (or vanilla-extract `style()`).

### Responsive Variants

**Change:** Variant props no longer accept responsive objects such as `size={{ '@initial': '1', '@bp2': '2' }}`. Pass a single value and switch it in your own code or stylesheet.

### Components as Selectors

**Change:** Components no longer expose a Stitches selector (`` `& ${Button}` ``, `.className`, `.selector`, `toString()`). Target your own class or a data attribute instead.

### Stitches Exports Removed

`styled`, `css`, `keyframes`, `createTheme`, `globalCss`, `getCssText`, `config`, and the `CSS` and `VariantProps` types are removed.

Their replacements are the vanilla-extract functions, used in your app's `.css.ts` files with the values and helpers from `@traefik-labs/faency/vanilla`. Your app needs the vanilla-extract bundler plugin. See [Writing Your Own Styles with Vanilla Extract](./USER_GUIDE.md#writing-your-own-styles-with-vanilla-extract).

| Stitches export                              | Replacement                                                                                                                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styled(Component, styles)`                  | `style(styleRule(styles))` in a `.css.ts` file, passed as `className`; `variants` become a `recipe()`                                                                                                             |
| `css(styles)`                                | `style(styleRule(styles))`                                                                                                                                                                                        |
| `globalCss(rules)`                           | `globalStyleRules(rules).forEach(([selector, rule]) => globalStyle(selector, rule))`                                                                                                                              |
| `keyframes(frames)`                          | `keyframes(keyframesRule(frames))`                                                                                                                                                                                |
| `createTheme(…)`                             | `globalStyle` with `vars` on the theme class, see [Using and Overriding Tokens](./USER_GUIDE.md#using-and-overriding-tokens-in-your-app) (vanilla-extract `createTheme(tokens, …)` needs a value for every token) |
| `lightTheme(primary)` / `darkTheme(primary)` | `FaencyProvider`, or the classes in `themes.light[primary]` / `themes.dark[primary]`                                                                                                                              |
| `getCssText()`                               | Nothing: Faency's CSS ships with the components (or in `style.css` for CommonJS); no `<style>` tag for SSR                                                                                                        |
| `config.theme.colors.orange11`               | `tokens.colors.orange[11]` (CSS variable) or `lightColors.orange11` / `darkColors.orange11` (raw value)                                                                                                           |
| `config.theme.<scale>`                       | `tokens.<scale>`, such as `tokens.space[2]`                                                                                                                                                                       |
| `config.media`                               | `breakpoints`                                                                                                                                                                                                     |
| `config.utils`                               | Applied by `styleRule()`, `globalStyleRules()` and `keyframesRule()`                                                                                                                                              |
| `CSS` type                                   | `FaencyStyle` for `styleRule()` input; `CSSProps['css']` for the `css` prop                                                                                                                                       |
| `VariantProps<typeof Component>`             | `RecipeVariants<typeof recipe>` from `@vanilla-extract/recipes`, or `ComponentProps<typeof Component>`                                                                                                            |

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

Breakpoints now always override the plain declarations of the same selector, as vanilla-extract writes `@media` rules last. With Stitches, a plain declaration written after a breakpoint won and made the breakpoint dead: `{ '@bp1': { color: 'red' }, color: 'blue' }` was blue everywhere, and is now red at bp1. Remove such dead breakpoints when migrating.

`darkTheme` and `lightTheme` are now the vanilla-extract theme classes (formerly `vanillaDarkTheme`/`vanillaLightTheme`), not Stitches theme functions.

### Renamed Exports

- Every `*Vanilla` component and type loses the suffix: `ButtonVanilla` → `Button`, `ButtonVanillaProps` → `ButtonProps`
- `VanillaExtractThemeProvider` → `FaencyProvider`, `useVanillaExtractTheme` → `useFaencyTheme`
- `vanillaTokens` → `tokens`, `vanillaThemes` → `themes`, `vanillaDarkTheme` → `darkTheme`, `vanillaLightTheme` → `lightTheme`
- `BADGE_COLORS_VANILLA` → `BADGE_COLORS`

### Other Removed Exports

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

- `useColorScheme`: use `useFaencyTheme`
- Color tokens `background`, `foreground`, `muted`, `mutedForeground`, `card`, `cardForeground`, `popover`, `popoverForeground`, `border`, `input`, `accent`, `accentForeground`, `destructive`, `destructiveForeground` and `ring` (in `vanillaTokens`, `$background`-style `css` values and `useFaencyTheme().colors`): no component used them and their values weren't from the Faency palette. Use `contentBg`, `cardBackground`, `textSubtle`, `divider`, `focusOutline`, or a `tone*` token instead.

### Per-Component CSS Imports

**Change:** In the ES module build, each component imports its own CSS file, so a bundler only includes the styles of the components you use. `import '@traefik-labs/faency/style.css'` is no longer needed with ESM. The CommonJS build has no CSS imports and still needs `style.css`.

Node can't load `.css` files, so tools that run the ES module build in Node without a bundler now fail with `Unknown file extension ".css"`:

```ts
// vite.config.ts (Vitest)
export default defineConfig({
  test: {
    server: { deps: { inline: ['@traefik-labs/faency'] } },
  },
});
```

**Migration:**

1. With Vitest, inline `@traefik-labs/faency` as shown above
2. With server-side rendering, make sure your framework bundles `@traefik-labs/faency` instead of loading it as an external Node module
3. Remove `import '@traefik-labs/faency/style.css'` from ESM apps, or keep it only if you need every style in one file; importing both loads the styles twice

Jest loads the CommonJS build by default and needs no change.

**Impact:** Medium - Every app running Vitest needs the config change

---

## Upgrading to v14.0.0

1. Wrap the app in the new `FaencyProvider` (see [Provider Changes](#provider-changes)), replacing the v13 `FaencyProvider` and `VanillaExtractThemeProvider`
2. Rename `*Vanilla` imports and the other [renamed exports](#renamed-exports)
3. Replace `styled`, `css` and the other [Stitches exports](#stitches-exports-removed)
4. Update `asChild` usage to the `as` prop
5. Rewrite `Select` options and change handlers for the Radix-based `Select`
6. Move `css` selectors, media queries and compound token values to classes
7. Inline `@traefik-labs/faency` in Vitest and drop the `style.css` import from ESM apps (see [Per-Component CSS Imports](#per-component-css-imports))
8. Apply the component-specific changes listed above
9. Test all components in your application
