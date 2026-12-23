#!/usr/bin/env node
/**
 * Checks the source architecture that the compiler cannot see.
 *
 * It reports nine rule codes:
 * - BOUND-0: a runtime dependency in package.json;
 * - BOUND-1: a package import from src;
 * - BOUND-2: an import that crosses the layer graph in docs/ARCHITECTURE.md;
 * - BOUND-3: a raw configuration identifier outside src/data;
 * - BOUND-4: a browser or Node global inside src/domain;
 * - BOUND-5: a source file outside the known layers;
 * - BOUND-6: a view-model import of navigation, coordinator, flow, session, or loader;
 * - BOUND-7: an import from a part of src/ui that has to stay independent, the design system or the scaffold;
 * - BOUND-8: a raw color, size, or duration in a style sheet of the design system or the scaffold, or a custom property that nothing defines.
 * - BOUND-9: a view that creates or styles an element itself, or writes a raw color or size, instead of naming a component.
 *
 * Run `node scripts/check-boundaries.mjs --self-test` to prove that every class is detected
 * and that a clean tree produces no findings.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const ALLOWED_IMPORTS = {
  domain: new Set(['domain']),
  data: new Set(['data', 'domain']),
  ui: new Set(['ui', 'domain']),
  composition: new Set(['composition', 'domain', 'data', 'ui']),
  entry: new Set(['composition']),
};

const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts'];

/**
 * Option, equipment, and step-type identifiers from the iOS configuration contract.
 * Step IDs are intentionally absent: they are configuration data, but generic strings such as
 * "plan" appear in other legitimate contexts. The wire vocabulary that a mapper must own is here.
 */
const WIRE_IDENTIFIERS = new Set([
  'welcome',
  'transport_mode',
  'equipment_readiness',
  'service_area',
  'weekly_hours',
  'capacity_summary',
  'bicycle',
  'scooter',
  'car',
  'city_center',
  'residential',
  'mixed',
  'insulated_delivery_bag',
  'phone_mount',
  'protective_helmet',
  'reflective_gear',
  'vehicle_documents',
]);

const DOM_AND_NODE_GLOBALS = new Set([
  'window',
  'document',
  'navigator',
  'location',
  'history',
  'localStorage',
  'sessionStorage',
  'console',
  'fetch',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'HTMLElement',
  'Element',
  'Event',
  'CustomEvent',
  'URL',
  'URLSearchParams',
  'AbortController',
  'AbortSignal',
  'process',
  'Buffer',
  'global',
  'globalThis',
]);

const VIEW_MODEL_FORBIDDEN_TARGETS = [
  'src/ui/OnboardingCoordinator.ts',
  'src/ui/OnboardingScreenFactory.ts',
  'src/ui/navigation/',
  'src/domain/flow/',
  'src/domain/useCases/LoadOnboardingUseCase.ts',
  'src/domain/useCases/OnboardingDefinitionProviding.ts',
];

const DESIGN_SYSTEM = 'src/ui/design-system/';
const SCAFFOLD = 'src/ui/scaffold/';
const VIEWS = 'src/ui/views/';

/** What a view would need to build a part of the page by hand. */
const HANDMADE = new Set(['createElement', 'createElementNS', 'innerHTML', 'style', 'className', 'classList', 'setAttribute', 'append']);

/** The parts of src/ui that know no domain, step, or screen, and what each of them may import. */
const INDEPENDENT_PARTS = [
  { part: DESIGN_SYSTEM, name: 'design system', targets: [DESIGN_SYSTEM] },
  { part: SCAFFOLD, name: 'scaffold', targets: [SCAFFOLD, DESIGN_SYSTEM] },
];

/** The generated tokens and the font file are where raw values belong. */
const RAW_VALUE_SOURCES = [`${DESIGN_SYSTEM}tokens/`, `${DESIGN_SYSTEM}fonts/`];

const RAW_VALUE =
  /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color|color-mix)a?\(|(?<![\w.-])-?(?:\d*\.)?\d+(?:px|rem|pt|ms|s)\b/gi;

function lineOf(sourceFile, node) {
  return sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
}

function displayPath(root, file) {
  return relative(root, file).split(sep).join('/');
}

function sourceFiles(root, extensions = SOURCE_EXTENSIONS) {
  const src = join(root, 'src');
  if (!existsSync(src)) {
    return [];
  }

  const files = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(path);
      } else if (extensions.some((extension) => entry.name.endsWith(extension))) {
        files.push(path);
      }
    }
  };
  visit(src);
  return files;
}

function layerOf(root, file) {
  const pathFromSrc = relative(join(root, 'src'), file);
  if (pathFromSrc.startsWith('..')) {
    return 'external';
  }

  const parts = pathFromSrc.split(sep);
  if (parts.length === 1) {
    if (parts[0] === 'main.ts') {
      return 'entry';
    }
    if (parts[0] === 'vite-env.d.ts') {
      return 'ambient';
    }
    return 'unknown';
  }

  const [first] = parts;
  return Object.hasOwn(ALLOWED_IMPORTS, first) ? first : 'unknown';
}

function resolveRelativeImport(fromFile, specifier) {
  const withoutSuffix = specifier.split(/[?#]/, 1)[0];
  const base = resolve(dirname(fromFile), withoutSuffix);
  const candidates = [
    base,
    ...SOURCE_EXTENSIONS.map((extension) => `${base}${extension}`),
    ...SOURCE_EXTENSIONS.map((extension) => join(base, `index${extension}`)),
  ];
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
}

function isPropertyName(node) {
  const parent = node.parent;
  if (parent === undefined) {
    return false;
  }
  return (
    (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
    (ts.isQualifiedName(parent) && parent.right === node) ||
    (ts.isPropertyAssignment(parent) && parent.name === node) ||
    (ts.isMethodDeclaration(parent) && parent.name === node) ||
    (ts.isPropertyDeclaration(parent) && parent.name === node) ||
    (ts.isPropertySignature(parent) && parent.name === node) ||
    (ts.isBindingElement(parent) && parent.propertyName === node)
  );
}

function isStringLiteralNode(node) {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

function checkRuntimeDependencies(root) {
  const packagePath = join(root, 'package.json');
  if (!existsSync(packagePath)) {
    return [];
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(packagePath, 'utf8'));
  } catch {
    return [
      {
        code: 'BOUND-0',
        file: 'package.json',
        line: 1,
        message: 'package.json could not be parsed, so the dependency rule cannot be verified.',
      },
    ];
  }

  const findings = [];
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    const entries = manifest[field];
    if (entries && typeof entries === 'object') {
      const names = Object.keys(entries);
      if (names.length > 0) {
        findings.push({
          code: 'BOUND-0',
          file: 'package.json',
          line: 1,
          message:
            `Runtime dependencies are forbidden; ${field} contains ${names.join(', ')}. ` +
            'Add a recorded decision and change the architecture together if that must change.',
        });
      }
    }
  }
  return findings;
}

/** Replaces a match with spaces and keeps its line breaks, so line numbers stay right. */
const blank = (text) => text.replace(/[^\n]/g, ' ');

function checkDesignSystemStyles(root) {
  const isStyled = (file) => INDEPENDENT_PARTS.some(({ part }) => displayPath(root, file).startsWith(part));
  const sheets = sourceFiles(root, ['.css'])
    .filter(isStyled)
    .map((file) => ({
      path: displayPath(root, file),
      css: readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, blank),
    }));

  const defined = new Set();
  for (const { css } of sheets) {
    for (const [, name] of css.matchAll(/(--[\w-]+)\s*:/g)) {
      defined.add(name);
    }
  }
  // A component may also set a property on its element.
  for (const file of sourceFiles(root).filter(isStyled)) {
    for (const [, name] of readFileSync(file, 'utf8').matchAll(/['"](--[\w-]+)['"]/g)) {
      defined.add(name);
    }
  }

  const findings = [];
  for (const { path, css } of sheets) {
    const report = (index, message) => {
      findings.push({ code: 'BOUND-8', file: path, line: css.slice(0, index).split('\n').length, message });
    };
    for (const match of css.matchAll(/var\(\s*(--[\w-]+)\s*([,)])/g)) {
      if (match[2] === ')' && !defined.has(match[1])) {
        report(match.index, `Nothing defines the custom property "${match[1]}".`);
      }
    }
    if (RAW_VALUE_SOURCES.some((source) => path.startsWith(source))) {
      continue;
    }
    // A condition of an at-rule cannot read a custom property, and a file name is not a value.
    const values = css.replace(/@[\w-]+[^{;]*[{;]/g, blank).replace(/url\([^)]*\)/g, blank);
    for (const match of values.matchAll(RAW_VALUE)) {
      if (Number.parseFloat(match[0]) !== 0) {
        report(match.index, `"${match[0]}" is a raw value; use a token from tokens.ts.`);
      }
    }
  }
  return findings;
}

export function collectFindings(root) {
  const findings = [...checkRuntimeDependencies(root), ...checkDesignSystemStyles(root)];
  const files = sourceFiles(root);

  for (const file of files) {
    const fromLayer = layerOf(root, file);
    if (fromLayer === 'ambient') {
      continue;
    }
    if (fromLayer === 'unknown') {
      findings.push({
        code: 'BOUND-5',
        file: displayPath(root, file),
        line: 1,
        message: 'Source files live under domain, data, ui, or composition; the entry point is src/main.ts.',
      });
      continue;
    }

    const text = readFileSync(file, 'utf8');
    const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const relativePath = displayPath(root, file);
    const isViewModel = relativePath.startsWith('src/ui/viewModels/');

    const report = (code, node, message) => {
      findings.push({
        code,
        file: relativePath,
        line: lineOf(sourceFile, node),
        message,
      });
    };

    const checkSpecifier = (node) => {
      const specifier = node.text;
      if (!specifier.startsWith('.')) {
        report(
          'BOUND-1',
          node,
          `Source cannot import the package "${specifier}"; the app has zero runtime dependencies.`,
        );
        return;
      }

      const target = resolveRelativeImport(file, specifier);
      if (target === null) {
        return;
      }
      const targetLayer = layerOf(root, target);
      if (!ALLOWED_IMPORTS[fromLayer].has(targetLayer)) {
        report(
          'BOUND-2',
          node,
          `"${specifier}" crosses from ${fromLayer} to ${targetLayer}. ` +
          `Allowed targets for ${fromLayer}: ${[...ALLOWED_IMPORTS[fromLayer]].join(', ')}.`,
        );
      }
      const independent = INDEPENDENT_PARTS.find(({ part }) => relativePath.startsWith(part));
      if (
        independent !== undefined &&
        !independent.targets.some((allowed) => displayPath(root, target).startsWith(allowed))
      ) {
        report(
          'BOUND-7',
          node,
          `The ${independent.name} knows no domain, step, or screen; pass a value in instead. ` +
          `Allowed targets: ${independent.targets.join(', ')}.`,
        );
      }
      if (isViewModel) {
        const targetPath = displayPath(root, target);
        if (
          VIEW_MODEL_FORBIDDEN_TARGETS.some(
            (forbidden) =>
              targetPath === forbidden || targetPath.startsWith(forbidden),
          )
        ) {
          report(
            'BOUND-6',
            node,
            'View models may not import navigation, a coordinator, a flow, a session, or a definition loader; they receive values and callbacks instead.',
          );
        }
      }
    };

    const visit = (node) => {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier !== undefined &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        checkSpecifier(node.moduleSpecifier);
      } else if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        node.arguments.length === 1 &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        checkSpecifier(node.arguments[0]);
      } else if (fromLayer !== 'data' && isStringLiteralNode(node) && WIRE_IDENTIFIERS.has(node.text)) {
        report(
          'BOUND-3',
          node,
          `"${node.text}" is a raw configuration identifier; it belongs in src/data.`,
        );
      } else if (
        fromLayer === 'domain' &&
        ts.isIdentifier(node) &&
        DOM_AND_NODE_GLOBALS.has(node.text) &&
        !isPropertyName(node)
      ) {
        report(
          'BOUND-4',
          node,
          `The domain layer may not use the browser or Node global "${node.text}".`,
        );
      }

      if (relativePath.startsWith(VIEWS)) {
        if (ts.isPropertyAccessExpression(node) && HANDMADE.has(node.name.text)) {
          report('BOUND-9', node.name, `A view only composes; "${node.name.text}" belongs in a component of the design system.`);
        } else if (isStringLiteralNode(node) && new RegExp(RAW_VALUE.source, 'i').test(node.text)) {
          report('BOUND-9', node, `"${node.text}" is a raw value; a component takes it from a token.`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sourceFile);
  }

  return findings;
}

function writeTree(root, files) {
  for (const [path, contents] of Object.entries(files)) {
    const absolute = join(root, path);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, contents);
  }
}

function selfTest() {
  const scratch = mkdtempSync(join(tmpdir(), 'routeready-boundaries-'));
  const failures = [];

  try {
    const cleanRoot = join(scratch, 'clean');
    writeTree(cleanRoot, {
      'package.json': JSON.stringify({ private: true, devDependencies: { vite: '0.0.0' } }),
      'src/domain/value.ts': 'export const value = 1;\n',
      'src/data/value.ts': "import { value } from '../domain/value';\nexport { value };\n",
      'src/ui/value.ts': "import { value } from '../domain/value';\nexport { value };\n",
      'src/ui/viewModels/clean.ts': "import { value } from '../../domain/value';\nexport const model = value;\n",
      'src/ui/design-system/tokens/tokens.css': ':root { --space: 12px; --color: #FFFFFF; }\n',
      'src/ui/design-system/card.ts': "export const property = '--card-width';\n",
      'src/ui/views/GoodView.ts': "import { plan } from '../scaffold/plan';\nexport const view = { title: 'Plan', plan };\n",
      'src/ui/scaffold/plan.ts': "import { property } from '../design-system/card';\nexport const plan = property;\n",
      'src/ui/design-system/card.css': [
        '/* 12px in a comment */',
        '.card { margin: 0 0px; padding: calc(2 * var(--space)); width: var(--card-width); color: var(--other, var(--color)); }',
        '.card { mask-image: url("./a#fff.svg"); }',
        '@container (max-width: 299px) { .card { flex: 1; } }',
        '',
      ].join('\n'),
      'src/composition/app.ts': [
        "import { value as fromDomain } from '../domain/value';",
        "import { value as fromData } from '../data/value';",
        "import { value as fromUi } from '../ui/value';",
        'export const values = [fromDomain, fromData, fromUi];',
        '',
      ].join('\n'),
      'src/main.ts': "import { values } from './composition/app';\nexport { values };\n",
    });
    const cleanFindings = collectFindings(cleanRoot);
    if (cleanFindings.length > 0) {
      failures.push(
        `expected a clean tree, got:\n${cleanFindings
          .map((finding) => `${finding.code} ${finding.file}:${finding.line}`)
          .join('\n')}`,
      );
    }

    const brokenRoot = join(scratch, 'broken');
    writeTree(brokenRoot, {
      'package.json': JSON.stringify({ private: true, dependencies: { 'left-pad': '1.0.0' } }),
      'src/domain/value.ts': 'export const value = 1;\n',
      'src/data/value.ts': 'export const value = 2;\n',
      'src/ui/value.ts': 'export const value = 3;\n',
      'src/domain/bad-layer.ts': "import { value } from '../data/value';\nexport { value };\n",
      'src/data/bad-layer.ts': "import { value } from '../ui/value';\nexport { value };\n",
      'src/domain/bad-wire.ts': "export const mode = 'bicycle';\n",
      'src/domain/bad-global.ts': 'export const element = document;\n',
      'src/ui/bad-package.ts': "import leftPad from 'left-pad';\nexport default leftPad;\n",
      'src/domain/flow/OnboardingFlow.ts': 'export const flow = 1;\n',
      'src/ui/viewModels/bad-ownership.ts': "import { flow } from '../../domain/flow/OnboardingFlow';\nexport const model = flow;\n",
      'src/stranded/thing.ts': 'export const thing = 1;\n',
      'src/ui/design-system/bad-import.ts': "import { value } from '../value';\nexport { value };\n",
      'src/ui/views/BadElementView.ts': "export const view = document.createElement('p');\n",
      'src/ui/views/BadValueView.ts': "export const gap = '24px';\n",
      'src/ui/scaffold/bad-import.ts': "import { value } from '../../domain/value';\nexport { value };\n",
      'src/ui/scaffold/bad-size.css': '.screen { padding: 24px; }\n',
      'src/ui/design-system/bad-color.css': '.card { color: #abc; }\n',
      'src/ui/design-system/bad-size.css': '@media (min-width: 1px) {\n  .card { margin: 0 12px; }\n}\n',
      'src/ui/design-system/bad-duration.css': '.card { transition: color 0.2s; }\n',
      'src/ui/design-system/bad-property.css': '.card { color: var(--missing); }\n',
    });

    const brokenFindings = collectFindings(brokenRoot);
    const codes = new Set(brokenFindings.map((finding) => finding.code));
    for (const expected of ['BOUND-0', 'BOUND-1', 'BOUND-2', 'BOUND-3', 'BOUND-4', 'BOUND-5', 'BOUND-6', 'BOUND-7', 'BOUND-8', 'BOUND-9']) {
      if (!codes.has(expected)) {
        failures.push(`rule ${expected} was not detected in the deliberately broken tree`);
      }
    }
    // One rule covers several mistakes, so each of them has to be found at its own place.
    for (const [path, line] of [
      [`${DESIGN_SYSTEM}bad-import.ts`, 1],
      [`${SCAFFOLD}bad-import.ts`, 1],
      [`${VIEWS}BadElementView.ts`, 1],
      [`${VIEWS}BadValueView.ts`, 1],
      [`${SCAFFOLD}bad-size.css`, 1],
      [`${DESIGN_SYSTEM}bad-color.css`, 1],
      [`${DESIGN_SYSTEM}bad-size.css`, 2],
      [`${DESIGN_SYSTEM}bad-duration.css`, 1],
      [`${DESIGN_SYSTEM}bad-property.css`, 1],
    ]) {
      const lines = brokenFindings.filter((finding) => finding.file === path).map((finding) => finding.line);
      if (lines.length !== 1 || lines[0] !== line) {
        failures.push(`expected one finding at ${path}:${line}, got lines [${lines.join(', ')}]`);
      }
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error('Boundary self-test failed:');
    for (const failure of failures) {
      console.error(`  ${failure}`);
    }
    return 1;
  }

  console.log('Boundary self-test passed: ten rule classes detected, clean tree clear.');
  return 0;
}

function main() {
  const argumentsFromCli = process.argv.slice(2);
  if (argumentsFromCli.length === 1 && argumentsFromCli[0] === '--self-test') {
    return selfTest();
  }
  if (argumentsFromCli.length > 0) {
    console.error(`Unknown argument(s): ${argumentsFromCli.join(' ')}`);
    return 2;
  }

  const files = sourceFiles(projectRoot);
  if (files.length === 0) {
    console.error('No source files found under src.');
    return 1;
  }

  const findings = collectFindings(projectRoot);
  if (findings.length > 0) {
    for (const finding of findings) {
      console.error(`${finding.file}:${finding.line}: error: [${finding.code}] ${finding.message}`);
    }
    return 1;
  }

  console.log(`Architecture boundaries: OK (${files.length} source files checked).`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
