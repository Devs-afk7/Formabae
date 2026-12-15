import { defineConfig } from 'vite';

// base './' keeps every asset path relative so the build works under
// a GitHub Pages project URL (https://user.github.io/<repo>/).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
} as never);
