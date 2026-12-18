// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs and Open Graph tags. Set SITE_URL in your hosting
  // environment when you deploy to your own domain.
  site: process.env.SITE_URL || 'https://veko-astro-theme.vercel.app',
  // Always ship CSS as external files (no inlined <style> blocks).
  build: { inlineStylesheets: 'never' },
  vite: {
    build: {
      rollupOptions: {
        output: {
          // Build hashes can end in "-" or "_"; a fixed ".min" suffix keeps CSS
          // file names in the usual `name.hash.min.css` shape.
          assetFileNames: (asset) =>
            (asset.names ?? []).some((n) => n.endsWith('.css'))
              ? '_astro/[name].[hash].min[extname]'
              : '_astro/[name].[hash][extname]',
        },
      },
    },
  },
});
