import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import boundaries from 'eslint-plugin-boundaries'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { boundaries },
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    settings: {
      'import/resolver': {
        typescript: { alwaysTryTypes: true, project: './tsconfig.app.json' },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
        { type: 'shared', pattern: 'src/shared' },
      ],
    },
    rules: {
      ...boundaries.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            '{{ from.element.types.[0] }} no puede importar {{ to.element.types.[0] }}: la direccion es app -> features -> shared',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: { to: { element: { types: ['app', 'feature', 'shared'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { types: ['feature', 'shared'] } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { types: ['shared'] } } },
            },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*'],
              message: 'Importa otra feature solo desde su API publica: @/features/<feature>',
            },
            {
              group: ['../../*'],
              message: 'Usa el alias @/ en lugar de rutas relativas largas',
            },
          ],
        },
      ],
    },
  },
  {
    // Codigo de shadcn que exporta variantes o hooks junto al componente (ui/ y el ThemeProvider de la
    // documentacion), y helpers de prueba que no usan recarga en caliente.
    files: [
      'src/shared/ui/**/*.tsx',
      'src/shared/components/theme-provider.tsx',
      'src/test/**/*.tsx',
    ],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Codigo generado por shadcn (ui/ y hooks/ como use-mobile o el Carousel): se deja identico a la CLI.
    files: ['src/shared/hooks/**/*.ts', 'src/shared/ui/**/*.tsx'],
    rules: { 'react-hooks/set-state-in-effect': 'off' },
  },
])
