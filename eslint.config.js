import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const ignored = [
  'dist/**',
  'node_modules/**',
  'coverage/**',
  'test-results/**',
  'playwright-report/**',
  'blob-report/**',
  'playwright/.cache/**',
];

const layerMessage = 'Import direction is part of the architecture; see docs/ARCHITECTURE.md.';
const tsFiles = ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'];

const restrictedImports = (patterns) => [
  'error',
  {
    patterns: patterns.map((group) => ({ group: [group], message: layerMessage })),
  },
];

const restrictedGlobals = [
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
].map((name) => ({
  name,
  message: 'The domain layer stays independent of the browser, the DOM, and Node (AGENTS.md).',
}));

export default [
  { ignores: ignored },
  {
    files: ['**/*.{js,mjs,cjs}'],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
  ...[...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked].map(
    (config) => ({
      ...config,
      files: config.files ?? tsFiles,
    }),
  ),
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    },
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports(['**/data/**', '**/ui/**', '**/composition/**']),
      'no-restricted-globals': ['error', ...restrictedGlobals],
    },
  },
  {
    files: ['src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports(['**/ui/**', '**/composition/**']),
    },
  },
  {
    files: ['src/ui/**/*.ts'],
    rules: {
      'no-restricted-imports': restrictedImports(['**/data/**', '**/composition/**']),
    },
  },
  {
    files: ['src/composition/**/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
];
