import fs from 'fs';
import { fileURLToPath, URL } from 'node:url';
import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  base: '/reactfast-craft-recipe/',
  server: {
    port: 5678,
    host: '0.0.0.0',
  },
  plugins: [
    react(), //
    tailwindcss(),
    stripHtmlComments(),
    stripSvgComments(),
    excludeFromBuild(['favicon-old.svg']),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});

/** Strips HTML comments from `index.html` at build time.
 *  Comments are for developers only and must never ship to production. */
function stripHtmlComments(): Plugin {
  return {
    name: 'strip-html-comments',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(/<!--[\s\S]*?-->/g, '');
    },
  };
}

/** Strips XML/HTML comments from all SVG modules at build time.
 *  Comments are for developers only and must never ship to production. */
// References:
// https://vite.dev/guide/api-plugin#transforming-custom-file-types
// https://vite.dev/guide/api-plugin#configresolved
function stripSvgComments(): Plugin {
  return {
    name: 'strip-svg-comments',
    apply: 'build',
    transform(code, id) {
      if (!id.includes('.svg')) return;
      return { code: code.replace(/<!--[\s\S]*?-->/g, ''), map: null };
    },
  };
}

/** Deletes the given files from the build output after all assets (including public/) are copied. */
function excludeFromBuild(files: string[]): Plugin {
  let outDir = 'dist';
  return {
    name: 'exclude-from-build',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      for (const file of files) {
        const target = fileURLToPath(new URL(`${outDir}/${file}`, import.meta.url));
        if (fs.existsSync(target)) fs.unlinkSync(target);
      }
    },
  };
}
