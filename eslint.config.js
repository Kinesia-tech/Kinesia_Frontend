import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

// ESLint revisa errores y convenciones sin ejecutar la aplicación.
// Las reglas por carpeta también comprueban que las capas respeten sus dependencias.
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
  // Las dependencias avanzan hacia dominio y shared, nunca hacia las vistas.
  {
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: [
            'react', 'react/*', 'react-dom', 'react-dom/*', 'react-router', 'axios',
            '@/app/**', '@/features/*/application/**', '@/features/*/infrastructure/**',
            '@/features/*/presentation/**', '@/shared/ui/**', '@/shared/hooks/**',
            '@/shared/http/**', '@/shared/storage/**', '@/shared/config/**',
            './**', '../**',
          ],
          message: 'Dominio contiene tipos y reglas puras. Usa imports con @/ y evita UI, estado e infraestructura.',
        }],
      }],
    },
  },
  {
    files: ['src/features/*/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: [
            '@/app/**', '@/features/*/presentation/**', '@/features/*/infrastructure/**',
            '@/shared/ui/**', '@/shared/http/**', '@/shared/storage/**', './**', '../**',
          ],
          message: 'Aplicaci?n depende de contratos de dominio; los repositorios se inyectan desde app.',
        }],
      }],
    },
  },
  {
    files: ['src/features/*/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: [
            '@/app/**', '@/features/*/application/**', '@/features/*/presentation/**',
            '@/shared/ui/**', '@/shared/hooks/**', './**', '../**',
          ],
          message: 'Infraestructura implementa los contratos del dominio y utiliza adaptadores de shared.',
        }],
      }],
    },
  },
  {
    files: ['src/features/*/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: [
            '@/app/**', '@/features/*/infrastructure/**',
            '@/shared/http/**', '@/shared/storage/**', './**', '../**',
          ],
          message: 'Las vistas y sus hooks usan la aplicaci?n; no acceden directamente a HTTP o almacenamiento.',
        }],
      }],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['@/app/**', '@/features/**', './**', '../**'],
          message: 'Shared es reutilizable y no depende de ninguna feature. Usa imports con @/.',
        }],
      }],
    },
  },
)
