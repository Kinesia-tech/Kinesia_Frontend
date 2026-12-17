import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  // Layered Architecture boundary rules
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'La capa domain debe ser TypeScript puro sin dependencia de React.',
            },
            {
              name: 'react-dom',
              message: 'La capa domain debe ser TypeScript puro sin dependencia de React DOM.',
            },
          ],
          patterns: [
            {
              group: ['@/presentation/*', '@/application/*', '@/infrastructure/*', '@/app/*'],
              message: 'La capa domain solo puede depender de domain y shared.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/presentation/*', '@/infrastructure/*', '@/app/*'],
              message: 'La capa application solo puede depender de application, domain y shared.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/presentation/*', '@/application/*', '@/app/*'],
              message: 'La capa infrastructure solo puede depender de infrastructure, domain y shared.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/infrastructure/*', '@/app/*'],
              message: 'La capa presentation no debe importar directamente desde infrastructure ni app.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/presentation/*', '@/application/*', '@/domain/*', '@/infrastructure/*', '@/app/*'],
              message: 'La capa shared no debe depender de otras capas de la aplicación.',
            },
          ],
        },
      ],
    },
  },
)
