import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Los plugins permiten transformar los componentes React y las clases de Tailwind durante el desarrollo y el build.
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // @/ apunta a src: las importaciones no necesitan cadenas largas como ../../../.
      '@': '/src',
    },
  },
  // jsdom simula el DOM para probar componentes sin abrir un navegador real.
  // setupFiles carga antes de las pruebas los ajustes compartidos del entorno.
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
