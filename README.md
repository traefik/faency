# Traefik Labs Faency

This is the React component library and design system for [Traefik Labs](https://traefik.io).

Built with React, Typescript, [vanilla-extract](https://vanilla-extract.style/), and [Radix UI Primitives](https://radix-ui.com/primitives/docs/overview/introduction).

- [Storybook](https://traefik.github.io/faency): every component, with its variants and props
- [User Guide](./docs/USER_GUIDE.md): setup, theming, tokens and writing your own styles
- [Migration Guide](./docs/MIGRATION.md): upgrading from v13

## Getting started

```sh
npm install @traefik-labs/faency
# or
yarn add @traefik-labs/faency
```

Wrap your app with `FaencyProvider`:

```jsx
import { Badge, Box, FaencyProvider } from '@traefik-labs/faency';

const App = () => (
  <FaencyProvider defaultTheme="system" primaryColor="blue">
    <Box css={{ p: '$4' }}>
      <Badge variant="blue">Hello Faency!</Badge>
    </Box>
  </FaencyProvider>
);
```

With an ES module bundler (Vite, webpack…), each component brings its own CSS, so there is nothing else to import. With CommonJS, Vitest or server-side rendering, see [Styles](./docs/USER_GUIDE.md#styles) in the User Guide.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the development setup, how components are written and styled, and the commit and release conventions.
