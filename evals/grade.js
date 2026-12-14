import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ESLint } from 'eslint';
import { chromium } from 'playwright';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import ts from 'typescript';
import { checkUsage, loadData } from '../packages/mcp-server/dist/index.js';

// The eval set's graders (0133). Each is plain code, never a model, so a
// grade means the same thing on every run. They read the built packages:
// run pnpm build first.

const root = new URL('../', import.meta.url);
const here = (path) => fileURLToPath(new URL(path, root));
const fromRoot = createRequire(here('package.json'));

// Only Squilp components and React: no other UI library, no raw HTML elements
// that a Squilp component replaces, and the components the task needs.
const allowedImports = /^(react|react\/jsx-runtime|@squilp\/react|@squilp\/core)$/;
const replacedElements = ['button', 'input', 'select', 'textarea', 'table', 'dialog', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'nav', 'progress'];

export function gradeComponents(code, expected = []) {
  const problems = [];
  const imports = [...code.matchAll(/import\s+[^'"]*?from\s+['"]([^'"]+)['"]/g)].map(([, source]) => source);
  for (const source of imports) if (!allowedImports.test(source)) problems.push(`imports ${source}`);
  const squilp = new Set(
    [...code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@squilp\/react['"]/g)].flatMap(([, names]) =>
      names.split(',').map((name) => name.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean),
    ),
  );
  for (const name of expected) if (!squilp.has(name)) problems.push(`does not use ${name}`);
  for (const element of replacedElements) if (new RegExp(`<${element}[\\s>/]`).test(code)) problems.push(`draws <${element}> instead of a Squilp component`);
  return problems;
}

let data;
export async function gradeUsage(code) {
  data ??= await loadData();
  return checkUsage(data.tokens, code, data.components).map(({ line, found, problem }) => `line ${line}: ${found}: ${problem}`);
}

let eslint;
export async function gradeLint(code) {
  eslint ??= new ESLint({ cwd: here('.') });
  // As app code, so the Tailwind rules apply (0030).
  const [{ messages }] = await eslint.lintText(code, { filePath: here('apps/eval/Screen.tsx') });
  return messages.map(({ line, ruleId, message }) => `line ${line}: ${ruleId ?? 'parse'}: ${message}`);
}

// The code builds: it typechecks against the built @squilp/react.
export async function gradeBuild(code) {
  const dir = here('evals/.out/');
  await mkdir(dir, { recursive: true });
  const file = `${dir}Screen${process.pid}${Math.random().toString(36).slice(2, 8)}.tsx`;
  await writeFile(file, code);
  try {
    const program = ts.createProgram([file], {
      strict: true,
      noEmit: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      skipLibCheck: true,
      baseUrl: here('.'),
      types: [],
      paths: {
        '@squilp/react': ['packages/react/dist/index.d.ts'],
        '@squilp/core': ['packages/core/dist/index.d.ts'],
        react: ['packages/react/node_modules/@types/react/index.d.ts'],
        'react/jsx-runtime': ['packages/react/node_modules/@types/react/jsx-runtime.d.ts'],
      },
    });
    return ts
      .getPreEmitDiagnostics(program)
      .filter((diagnostic) => diagnostic.file?.fileName === file.replaceAll('\\', '/') || diagnostic.file?.fileName === file)
      .map((diagnostic) => {
        const line = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1;
        return `line ${line}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`;
      });
  } finally {
    await rm(file, { force: true });
  }
}

// Axe passes: the screen is rendered with Squilp's CSS in Chromium and checked
// with the rules Storybook uses (0019), in each color mode.
const fromReact = createRequire(here('packages/react/package.json'));
const modules = {
  '@squilp/react': pathToFileURL(here('packages/react/dist/index.js')).href,
  '@squilp/core': pathToFileURL(here('packages/core/dist/index.js')).href,
  // The same React the built components use, so hooks share one instance.
  react: pathToFileURL(fromReact.resolve('react')).href,
  'react/jsx-runtime': pathToFileURL(fromReact.resolve('react/jsx-runtime')).href,
};
const modes = ['light', 'dark', 'high-contrast'];
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function renderScreen(code) {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const js = outputText.replace(/from\s+(['"])([^'"]+)\1/g, (whole, quote, source) =>
    modules[source] ? `from ${quote}${modules[source]}${quote}` : whole,
  );
  const dir = here('evals/.out/');
  await mkdir(dir, { recursive: true });
  const file = `${dir}render${process.pid}${Math.random().toString(36).slice(2, 8)}.mjs`;
  await writeFile(file, js);
  try {
    const { default: Screen } = await import(pathToFileURL(file).href);
    if (typeof Screen !== 'function') throw new Error('the file has no default-exported component');
    const { ToastProvider } = await import(modules['@squilp/react']);
    return renderToString(createElement(ToastProvider, null, createElement(Screen)));
  } finally {
    await rm(file, { force: true });
  }
}

let browser;
let css;
export async function gradeAxe(code) {
  let html;
  try {
    html = await renderScreen(code);
  } catch (error) {
    return [`does not render: ${error instanceof Error ? error.message : String(error)}`];
  }
  css ??= (await Promise.all([here('packages/tokens/dist/css/tokens.css'), here('packages/react/dist/styles.css')].map((file) => readFile(file, 'utf8')))).join('\n');
  // The page an app gives every screen, as Storybook's preview does.
  css += '\nbody { margin: 0; background: var(--squilp-color-background-page); color: var(--squilp-color-text-default); font-family: var(--squilp-text-family-default); }';
  browser ??= await chromium.launch();
  const page = await browser.newPage();
  const problems = new Set();
  try {
    for (const mode of modes) {
      await page.setContent(`<!doctype html><html lang="en" data-color-mode="${mode}"><head><title>Eval</title><style>${css}</style></head><body><main>${html}</main></body></html>`);
      await page.addScriptTag({ path: fromRoot.resolve('axe-core/axe.min.js') });
      const violations = await page.evaluate(async (values) => {
        // Runs in the page, where the script tag above added axe.
        const { violations } = await globalThis.axe.run(globalThis.document, { runOnly: { type: 'tag', values } });
        return violations.map(({ id, help, nodes }) => ({ id, help, count: nodes.length }));
      }, tags);
      for (const { id, help, count } of violations) problems.add(`${id}: ${help} (${count} ${count === 1 ? 'element' : 'elements'}, ${mode})`);
    }
  } finally {
    await page.close();
  }
  return [...problems];
}

// Closes the browser the axe grader opened.
export async function closeGraders() {
  await browser?.close();
  browser = undefined;
}

// Every grade for one answer. A task passes when every list is empty.
export async function grade(code, expected) {
  const results = {
    components: gradeComponents(code, expected),
    usage: await gradeUsage(code),
    lint: await gradeLint(code),
    build: await gradeBuild(code),
    axe: await gradeAxe(code),
  };
  return { pass: Object.values(results).every((problems) => problems.length === 0), results };
}
