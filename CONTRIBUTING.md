# Contributing to Faency

Thanks for helping out! This page gets you set up and walks through how a component is built. For the finer rules and known pitfalls, see the [Component Reference](docs/COMPONENT_REFERENCE.md).

## Getting Set Up

1. Use the Node version in `.nvmrc` (`nvm use`).
2. Enable Corepack, so `yarn` runs the Yarn version set in `package.json` (Node 25 and later no longer bundle it):

   ```sh
   npm install -g corepack
   corepack enable
   ```

3. Install and start Storybook:

   ```sh
   yarn install
   yarn storybook
   ```

Storybook opens at http://localhost:6006 and reloads as you edit.

<details>
<summary>Working in Docker instead</summary>

```sh
docker run -it --rm -v $(pwd):/usr/local/src/ -v faency-node-modules:/usr/local/src/node_modules -w /usr/local/src/ -p 6006:6006 -p 24678:24678 node:$(sed 's/^v//' .nvmrc) bash
```

Inside the container, run `yarn storybook --host 0.0.0.0` and open http://localhost:6006 on your machine.

</details>

Other commands you'll use:

| Command                       | What it does                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `yarn test`                   | Jest in watch mode                                                                    |
| `yarn typecheck`              | Type-checks the project                                                               |
| `yarn lint`                   | ESLint on `components` and `styles`                                                   |
| `yarn build`                  | Builds the library into `dist`                                                        |
| `yarn check:css-tree-shaking` | After `yarn build`, checks that consumer bundlers can't tree-shake component CSS away |

## How a Component Is Built

Each component lives in its own folder in `components/`:

```text
components/Tag/
├── Tag.css.ts        # styles, written with vanilla-extract
├── Tag.tsx           # the React component
├── Tag.stories.tsx   # Storybook stories
├── Tag.test.tsx      # Jest tests
└── index.ts          # exports
```

Styles are written in TypeScript with [vanilla-extract](https://vanilla-extract.style/) and turned into plain CSS at build time. Variants are a [recipe](https://vanilla-extract.style/documentation/packages/recipes/), and every value comes from the design tokens, so it follows the light and dark themes:

```ts
// Tag.css.ts
import { recipe } from '@vanilla-extract/recipes';

import { tokens } from '@/styles/tokens.css';

export const tagRecipe = recipe({
  base: {
    borderRadius: tokens.radii.pill,
    color: tokens.colors.hiContrast,
  },
  variants: {
    size: {
      small: { padding: tokens.space['1'] },
      large: { padding: tokens.space['2'] },
    },
  },
  defaultVariants: { size: 'small' },
});
```

The component applies the recipe class and supports the `css` prop that every Faency component takes:

```tsx
// Tag.tsx
import { forwardRef, HTMLAttributes } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { tagRecipe } from './Tag.css';

export type TagProps = HTMLAttributes<HTMLSpanElement> &
  CSSProps &
  RecipeVariantProps<typeof tagRecipe>;

export const Tag = forwardRef<HTMLSpanElement, TagProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(tagRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    return (
      <span
        ref={ref}
        className={cx(tagRecipe(variants), className)}
        style={mergedStyles}
        {...props}
      />
    );
  },
);

Tag.displayName = 'Tag';
```

For real examples, start with [Spinner](components/Spinner/Spinner.tsx) (simple), [Badge](components/Badge/Badge.tsx) (takes an `as` prop) and [Popover](components/Popover/Popover.tsx) (built on Radix).

## Adding a Component

- [ ] Styles in `ComponentName.css.ts`, using tokens rather than hard-coded values
- [ ] The component in `ComponentName.tsx`, with `css`, `className`, `style` and a forwarded ref
- [ ] An `as` prop, unless the element has to stay fixed (form controls, lists, tables)
- [ ] Stories for every variant, checked in light and dark mode
- [ ] Tests, including an accessibility check (see [Tests](docs/COMPONENT_REFERENCE.md#tests))
- [ ] Exports in the component's `index.ts` and in the root [index.ts](index.ts)
- [ ] `yarn test`, `yarn typecheck`, `yarn lint` and `yarn build` pass

A few conventions worth knowing up front:

- **Hover and active colors** go in `background-image` with `stateLayers`, not on `::before`/`::after`. See [Hover and Active States](docs/COMPONENT_REFERENCE.md#hover-and-active-states).
- **Radix parts** take `as` instead of `asChild`. Build them with `createPolymorphicPart`; see [Radix Parts](docs/COMPONENT_REFERENCE.md#polymorphic-components-and-radix-parts).
- **Component colors** that aren't in the global tokens go in a `ComponentName.theme.ts`; see [Component Theme Tokens](docs/COMPONENT_REFERENCE.md#component-theme-tokens).

## Pull Requests

Pull requests are always welcome. For a big change, open an issue first so we can talk it through.

Keep each PR small and focused on one thing, and say what problem it solves: several small PRs are much easier to review than one big one. The [PR template](.github/pull_request_template.md) lists what to include.

## Commits and Releases

Every commit on `master` is released automatically by [semantic-release](https://github.com/semantic-release/semantic-release), which picks the version from the commit message. Use [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/):

| Type                                   | For                       | Release |
| -------------------------------------- | ------------------------- | ------- |
| `feat`                                 | A new feature             | minor   |
| `fix`, `perf`, `revert`                | A fix, speed-up or revert | patch   |
| `build`, `chore`, `ci`, `docs`, `test` | Anything else             | none    |

A breaking change (`feat!: …`, or a `BREAKING CHANGE:` footer) releases a major version, and needs a section in [MIGRATION.md](docs/MIGRATION.md).
