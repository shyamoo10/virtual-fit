import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VirtualFit',
      formats: ['es', 'iife'],
      fileName: (format) =>
        format === 'es' ? 'virtual-fit.esm.js' : 'virtual-fit.iife.js',
    },
    outDir: 'dist',
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      external: [],
    },
  },
})
