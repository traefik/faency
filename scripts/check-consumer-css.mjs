// Builds a Vite app that imports only { TextField } from the built package: it must keep TextField's CSS
// (style modules must not be tree-shaken away) and drop unrelated component CSS (tree-shaking still works).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const firstClassName = (stylesModule, exportName) => {
  const source = readFileSync(resolve(root, 'dist', stylesModule), 'utf8');
  const className = source.match(new RegExp(`${exportName} = "([^"]+)"`))?.[1];
  if (!className)
    throw new Error(`${exportName} not found in dist/${stylesModule}; run yarn build first`);
  return className;
};

const kept = firstClassName('components/TextField/TextField.styles.js', 'adornmentButton');
const dropped = firstClassName('components/Table/Table.styles.js', '\\w+');

const output = await build({
  configFile: false,
  logLevel: 'error',
  root: resolve(root, 'scripts/consumer-fixture'),
  resolve: { alias: { '@traefik-labs/faency': resolve(root, 'dist/index.js') } },
  build: {
    write: false,
    minify: false,
    lib: { entry: 'main.js', formats: ['es'], fileName: 'main' },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      onwarn: (warning, warn) => warning.code !== 'MODULE_LEVEL_DIRECTIVE' && warn(warning),
    },
  },
});

const css = [output]
  .flat()
  .flatMap((result) => result.output)
  .filter((asset) => asset.fileName.endsWith('.css'))
  .map((asset) => asset.source)
  .join('\n');

const errors = [];
if (!css.includes(`.${kept}`)) {
  errors.push(
    `TextField's .${kept} (adornmentButton) rule is missing: its style module was tree-shaken away.`,
  );
}
if (css.includes(`.${dropped}`)) {
  errors.push(
    `Table's .${dropped} rule is present: unused component CSS is no longer tree-shaken.`,
  );
}
if (errors.length) {
  console.error(
    `Consumer CSS check failed for a Vite app importing only { TextField }:\n- ${errors.join('\n- ')}`,
  );
  process.exit(1);
}
console.log(`Consumer CSS check passed: keeps .${kept} (TextField), drops .${dropped} (Table).`);
