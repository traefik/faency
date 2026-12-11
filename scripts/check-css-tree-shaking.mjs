// Fails when a consumer bundler could tree-shake a component's CSS away. Run after `yarn build`.
// 1. Every bare relative import in dist (`import './x.js'`, `require('./x.cjs')`) and every generated style module
//    must match package.json `sideEffects`, or bundlers drop it together with the CSS it imports.
// 2. For every module whose style import was left bare by the build, a Vite app importing only that module's
//    exports must keep its CSS. A control app importing only { Box } must drop unrelated (Table) CSS.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, matchesGlob, relative, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const { sideEffects } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const errors = [];

const read = (file) => readFileSync(file, 'utf8');
const toPackagePath = (file) => relative(root, file).split('\\').join('/');
const hasSideEffects = (file) =>
  Array.isArray(sideEffects) &&
  sideEffects.some((pattern) => matchesGlob(toPackagePath(file), pattern));
const exportedNames = (file) =>
  Array.from(read(file).matchAll(/^export \{([^}]*)\};?$/gm))
    .flatMap(([, names]) => names.split(','))
    .map((name) =>
      name
        .trim()
        .split(/\s+as\s+/)
        .pop(),
    )
    .filter(Boolean);

const files = readdirSync(dist, { recursive: true })
  .map((file) => resolve(dist, file))
  .filter((file) => /\.c?js$/.test(file));
if (!files.length) throw new Error('dist is empty; run yarn build first');

const bareImports = new Map();
for (const file of files) {
  const targets = Array.from(
    read(file).matchAll(/^(?:import\s+|require\()['"](\.{1,2}\/[^'"]+)['"]\)?;?$/gm),
    ([, specifier]) => resolve(dirname(file), specifier),
  );
  bareImports.set(file, targets);
  for (const target of targets) {
    if (!hasSideEffects(target)) {
      errors.push(
        `${toPackagePath(file)} has a bare import of ${toPackagePath(target)}, not covered by sideEffects.`,
      );
    }
  }
  if (/\.styles\.c?js$/.test(file) && !hasSideEffects(file)) {
    errors.push(`${toPackagePath(file)} is a style module not covered by sideEffects.`);
  }
}

const firstClassName = (stylesModule) => {
  const cssImport = read(stylesModule).match(/^import ['"](\.\/[^'"]+\.css)['"];?$/m)?.[1];
  if (!cssImport) return undefined;
  return read(resolve(dirname(stylesModule), cssImport)).match(/\.(_[a-z0-9]+)\b/)?.[1];
};

const indexExports = new Set(exportedNames(resolve(dist, 'index.js')));
const importCode = (file) => {
  const names = exportedNames(file).filter((name) => indexExports.has(name));
  return names.length
    ? `import { ${names.join(', ')} } from '@traefik-labs/faency';\nconsole.log(${names.join(', ')});`
    : `import * as module from '${file}';\nconsole.log(module);`;
};

const consumerCss = async (entryCode) => {
  const output = await build({
    configFile: false,
    logLevel: 'error',
    root,
    publicDir: false,
    resolve: { alias: { '@traefik-labs/faency': resolve(dist, 'index.js') } },
    plugins: [
      {
        name: 'consumer-entry',
        enforce: 'pre',
        resolveId: (id) => (id.endsWith('virtual:consumer') ? '\0virtual:consumer' : undefined),
        load: (id) => (id === '\0virtual:consumer' ? entryCode : undefined),
      },
    ],
    build: {
      write: false,
      minify: false,
      lib: { entry: 'virtual:consumer', formats: ['es'], fileName: 'main' },
      rolldownOptions: {
        external: [/^react($|\/)/, /^react-dom($|\/)/],
        onwarn: (warning, warn) => warning.code !== 'MODULE_LEVEL_DIRECTIVE' && warn(warning),
      },
    },
  });
  return [output]
    .flat()
    .flatMap((result) => result.output)
    .filter((asset) => asset.fileName.endsWith('.css'))
    .map((asset) => asset.source)
    .join('\n');
};

const bareStyleImports = (file) =>
  (bareImports.get(file) || []).filter((target) => target.endsWith('.styles.js'));
const consumerTargets = files.filter(
  (file) => file.endsWith('.js') && bareStyleImports(file).length,
);
for (const file of consumerTargets) {
  const entryCode = importCode(file);
  const css = await consumerCss(entryCode);
  for (const stylesModule of bareStyleImports(file)) {
    const className = firstClassName(stylesModule);
    if (className && !css.includes(`.${className}`)) {
      errors.push(
        `A Vite app running \`${entryCode.split('\n')[0]}\` lost .${className} from ${toPackagePath(stylesModule)}.`,
      );
    }
  }
}

const boxClass = firstClassName(resolve(dist, 'components/Box/Box.styles.js'));
const tableClass = firstClassName(resolve(dist, 'components/Table/Table.styles.js'));
const controlCss = await consumerCss(importCode(resolve(dist, 'components/Box/Box.js')));
if (!boxClass || !controlCss.includes(`.${boxClass}`)) {
  errors.push(`A Vite app importing only { Box } lost Box's CSS (.${boxClass}).`);
}
if (!tableClass || controlCss.includes(`.${tableClass}`)) {
  errors.push(
    `A Vite app importing only { Box } bundled Table's CSS (.${tableClass}): CSS is no longer tree-shaken.`,
  );
}

if (errors.length) {
  console.error(`CSS tree-shaking check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `CSS tree-shaking check passed: ${files.length} modules checked against sideEffects; ` +
    `consumer builds keep the CSS of bare style imports in ` +
    `${consumerTargets.map(toPackagePath).join(', ') || 'none'}; a Box-only app drops Table's CSS.`,
);
