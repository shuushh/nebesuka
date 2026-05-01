import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  // Relative base so assets work on GitHub Pages (/repo/) and custom domains.
  base: './',
  server: {
    watch: {
      // Native watchers often miss saves on Windows (OneDrive, AV, etc.).
      usePolling: true,
      interval: 150,
    },
  },
})
