import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Two separate pages (a multi-page app, no router): the public site (index.html, which
// uses #anchors) and the admin dashboard (admin.html).
export default defineConfig({
  // Relative asset URLs, so the built site works from any folder, like the old static files.
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': fromRoot('./src') },
  },
  build: {
    // Browsers that support everything the stylesheet uses (e.g. light-dark()) natively. Without
    // this, the CSS minifier rewrites light-dark() into a polyfill that needs a color-scheme
    // declaration the site doesn't have, which would change the page's colors.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    rolldownOptions: {
      input: {
        main: fromRoot('./index.html'),
        admin: fromRoot('./admin.html'),
      },
    },
  },
});
