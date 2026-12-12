// @ts-check
/**
 * Hayde ESLint config. The architecture rules live here and are documented in
 * docs/ARCHITECTURE.md; change both together.
 */
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const WEB = 'apps/web/src';
const TS_PROJECTS = ['apps/web/tsconfig.json', 'packages/domain/tsconfig.json'];

/** Files that belong to the app's architecture layers. */
const ARCH_FILES = [
  `${WEB}/**/*.{ts,tsx}`,
  'packages/domain/src/**/*.ts',
  'supabase/functions/**/*.ts',
];

/** Matches any file inside an element's root `index.ts` (its public API). */
const PUBLIC_API = { fileInternalPath: 'index.ts' };

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      `${WEB}/shared/types/database.types.ts`,
      'supabase/.temp/**',
      '.agents/**',
      'skills-lock.json',
    ],
  },

  // ── Base: every JS/TS file ──────────────────────────────────────────────────────────────────
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },

  // ── TypeScript (type-aware) for the Node/Vite side ──────────────────────────────────────────
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['apps/web/vite.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: false },
        },
      ],
    },
  },

  // The service worker is plain JavaScript served from /sw.js.
  {
    files: ['apps/web/public/sw.js'],
    languageOptions: { globals: { ...globals.serviceworker } },
  },

  // Deno Edge Functions are checked by `deno check`/`deno lint`, not tsc, so no type info here.
  {
    files: ['supabase/functions/**/*.ts'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      parserOptions: { projectService: false },
      globals: { Deno: 'readonly' },
    },
  },

  // ── Imports: ordering, no default exports, no cycles ────────────────────────────────────────
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ project: TS_PROJECTS, noWarnOnMultipleProjects: true }),
      ],
    },
    rules: {
      'import-x/no-default-export': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-self-import': 'error',
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'type'],
          pathGroups: [
            {
              pattern: '{@app,@features,@modules,@design,@shared}/**',
              group: 'internal',
            },
            { pattern: '@hayde/domain', group: 'internal', position: 'before' },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: [`${WEB}/**/*.{ts,tsx}`, 'packages/domain/src/**/*.ts'],
    rules: { 'import-x/no-cycle': ['error', { maxDepth: 10 }] },
  },
  {
    // Default exports are allowed only for route pages (lazy routes) and tool config files.
    files: [`${WEB}/features/*/pages/**/*.tsx`, '**/*.config.{ts,js}', '**/vite.config.ts'],
    rules: { 'import-x/no-default-export': 'off' },
  },

  // ── React ───────────────────────────────────────────────────────────────────────────────────
  {
    files: [`${WEB}/**/*.{ts,tsx}`],
    extends: [reactHooks.configs.flat['recommended-latest'], jsxA11y.flatConfigs.strict],
    plugins: { 'react-refresh': reactRefresh },
    languageOptions: { globals: globals.browser },
    rules: {
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'dangerouslySetInnerHTML is forbidden (XSS). Render text, never HTML.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@supabase/supabase-js'],
              message:
                'Only shared/api/supabaseClient.ts may import supabase-js. Use a feature api/*.api.ts.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [`${WEB}/shared/api/supabaseClient.ts`],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: [`${WEB}/app/main.tsx`, `${WEB}/app/router/**/*.tsx`],
    rules: { 'react-refresh/only-export-components': 'off' },
  },

  // ── Architecture boundaries ─────────────────────────────────────────────────────────────────
  {
    files: ARCH_FILES,
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: TS_PROJECTS, noWarnOnMultipleProjects: true } },
      'boundaries/root-path': import.meta.dirname,
      'boundaries/include': ARCH_FILES,
      'boundaries/elements': [
        { type: 'app', pattern: `${WEB}/app`, partialMatch: false },
        {
          type: 'feature',
          pattern: `${WEB}/features/*`,
          capture: ['feature'],
          partialMatch: false,
        },
        {
          type: 'module',
          pattern: `${WEB}/modules/*`,
          capture: ['module'],
          partialMatch: false,
        },
        { type: 'design', pattern: `${WEB}/design`, partialMatch: false },
        { type: 'shared', pattern: `${WEB}/shared`, partialMatch: false },
        { type: 'domain', pattern: 'packages/domain/src', partialMatch: false },
        { type: 'edge-shared', pattern: 'supabase/functions/_shared', partialMatch: false },
        {
          type: 'edge-function',
          pattern: 'supabase/functions/*',
          capture: ['fn'],
          partialMatch: false,
        },
      ],
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            '{{ from.element.types.[0] }} may not import {{ to.element.types.[0] }} here. See docs/ARCHITECTURE.md → Import boundaries.',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: [
                  { element: { type: 'feature', ...PUBLIC_API } },
                  { element: { type: 'module', ...PUBLIC_API } },
                  { element: { types: ['design', 'shared', 'domain'] } },
                ],
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: [
                  { element: { type: 'feature', ...PUBLIC_API } },
                  { element: { type: 'module', ...PUBLIC_API } },
                  { element: { types: ['design', 'shared', 'domain'] } },
                ],
              },
            },
            {
              from: { element: { type: 'module' } },
              allow: { to: { element: { types: ['design', 'shared', 'domain'] } } },
            },
            {
              from: { element: { type: 'design' } },
              allow: { to: { element: { type: 'shared', fileInternalPath: 'utils/**' } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'domain' } } },
            },
            {
              from: { element: { type: 'edge-function' } },
              allow: { to: { element: { types: ['edge-shared', 'domain'] } } },
            },
            {
              from: { element: { type: 'edge-shared' } },
              allow: { to: { element: { type: 'domain' } } },
            },
          ],
        },
      ],
    },
  },

  // ── Domain purity: no React, Supabase, Deno or browser APIs ─────────────────────────────────
  {
    files: ['packages/domain/src/**/*.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!zod$|\\.{1,2}/).*',
              message: '@hayde/domain is pure TS: only relative imports and zod are allowed.',
            },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'Deno', 'window', 'document', 'localStorage', 'fetch'],
    },
  },

  // ── Edge Functions: least privilege ─────────────────────────────────────────────────────────
  {
    files: ['supabase/functions/**/*.ts'],
    ignores: [
      'supabase/functions/_shared/db/adminClient.ts',
      'supabase/functions/{adapt-plans,coach-checkin,send-notifications,stripe-webhook,delete-account}/**',
      // Writes only the shared barcode cache, through an RPC users cannot call.
      'supabase/functions/food-barcode/handler.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/_shared/db/adminClient*'],
              message:
                'The service-role adminClient is allowed only in cron, webhook and account-deletion functions. Use userClient (RLS-scoped).',
            },
          ],
        },
      ],
    },
  },

  prettier,
);
