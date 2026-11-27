# Traefik Labs Faency

This is the React component library and design system for [Traefik Labs](https://traefik.io).

Built with React, Typescript, [vanilla-extract](https://vanilla-extract.style/), and [Radix UI Primitives](https://radix-ui.com/primitives/docs/overview/introduction).

## Demo (Storybook)

You can find the Storybook with an example for every component in this library [here](https://traefik.github.io/faency).

## Getting started

### How to use Faency

```sh
npm install @traefik-labs/faency@next

# or

yarn add @traefik-labs/faency@next
```

Import the CSS file in your app's entry point:

```jsx
import '@traefik-labs/faency/style.css';
```

Wrap your app with the `FaencyProvider`, which holds the theme configuration. `primaryColor` is one of `neon`, `blue`, `orange`, `red`, `green`, `deepBlue` or `grayBlue`.

```jsx
import { Badge, Box, FaencyProvider } from '@traefik-labs/faency';

const App = () => (
  <FaencyProvider defaultTheme="light" primaryColor="blue">
    <Box css={{ p: '$4' }}>
      <Badge variant="blue">Hello Faency!</Badge>
    </Box>
  </FaencyProvider>
);
```

> **Note**: Faency components use static CSS generated at build time by vanilla-extract. See the [User Guide](./USER_GUIDE.md) for theming and tokens. Upgrading from v13? See [Breaking Changes](./BREAKING_CHANGES.md).

## How to contribute

- Make sure you have the Node version in `.nvmrc` (`nvm use`), or if you prefer, you can work in a Docker container:

```sh
docker run -it --rm -v $(pwd):/usr/local/src/ -v faency-node-modules:/usr/local/src/node_modules -w /usr/local/src/ -p 6006:6006 -p 24678:24678 node:$(sed 's/^v//' .nvmrc) bash
```

- Install and enable Corepack (no longer bundled with Node since v25), so `yarn` runs the Yarn version set in `package.json`

```sh
npm install -g corepack
corepack enable
```

- Install the project dependencies

```sh
yarn install
```

- Run the Storybook

```sh
yarn storybook
```

Storybook opens in your browser and hot reloads whenever the code changes.

In the Docker container, run `yarn storybook --host 0.0.0.0` instead. Nothing opens by itself there, so open http://localhost:6006 on your machine.

### Writing stories

We use Stories to demonstrate how components can behave and which variants they can take, so it's expected that every component has a Story.
Check out how to create stories in the [Storybook Docs](https://storybook.js.org/docs/react/writing-stories/introduction).

### Opening Pull requests

[Pull requests](https://docs.github.com/en/github/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) are always welcome, but if you have a big change that you would like to work on, it's recommended to open an issue, so we can discuss it beforehand.

A good PR is small, focuses on a single feature or improvement, and clearly communicates the problem it solves.

Try not to include more than one issue in a single PR. It's much easier for us to review multiple small pull requests than one that is large and unwieldy.

Note we follow [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/).

Please follow the provided [PR template](/.github/pull_request_template.md).

### Release process

We use [semantic-release/semantic-release](https://github.com/semantic-release/semantic-release) to automagically release any commit on the `master` branch.

Recommended conventional commit types:

```json
["build", "chore", "ci", "docs", "feat", "fix", "revert", "test"]
```

- `build`/`chore`: Changes that affect the build system or external dependencies (example scopes: gulp, broccoli, npm)
- `ci`: Changes to CI configuration files and scripts (examples: CircleCi, SauceLabs)
- `docs`: Documentation (comments) only changes
- `feat`: A new feature
- `fix`: A bug fix
- `revert`: Reverts a previous commit
- `test`: Adding missing tests or correcting existing tests

Breaking change syntax:

```text
<type>!: <description>
```

Matching between commit type and release

```js
[
  { breaking: true, release: 'major' },
  // types impacting release version
  { revert: true, release: 'patch' },
  { type: 'feat', release: 'minor' },
  { type: 'fix', release: 'patch' },
  { type: 'perf', release: 'patch' },
];
```

See [semantic-release/commit-analyzer](https://github.com/semantic-release/commit-analyzer#readme) for more information.
