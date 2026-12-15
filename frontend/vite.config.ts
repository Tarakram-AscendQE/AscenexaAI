import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Development only: writes each page's head tags (title, description, canonical link, …) into
 * index.html, as scripts/prerender.ts does for the build, from the same source (src/app/head.ts).
 */
const devHead: Plugin = {
  name: 'dev-route-head',
  apply: 'serve',
  transformIndexHtml: {
    order: 'post',
    async handler(html, ctx) {
      if (!ctx.server) return html;
      // Pages are served through the SPA fallback (path /index.html); originalUrl is the address asked for.
      const pathname = new URL(ctx.originalUrl ?? ctx.path, 'http://localhost').pathname;
      const { headHtml } = (await ctx.server.ssrLoadModule('/src/app/head.ts')) as { headHtml: (route: unknown) => string };
      const { routeFor } = (await ctx.server.ssrLoadModule('/src/app/routes.tsx')) as { routeFor: (pathname: string) => unknown };
      return html.replace('<!--app-head-->', headHtml(routeFor(pathname)));
    },
  },
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), devHead],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5175,
    strictPort: true,
    // The blog API (backend/, `npm run dev:api`) on the same origin, as in production.
    proxy: {
      '/api': { target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000', changeOrigin: false },
      '/uploads': { target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000', changeOrigin: false },
    },
  },
  build: {
    target: 'es2022',
    // No public source maps in production builds.
    sourcemap: false,
    // Hashed build output goes to /static (cached for a year); /assets holds stable-named public files.
    assetsDir: 'static',
    // Pre-rendered HTML is written by scripts/prerender.ts after both builds.
    emptyOutDir: true,
    // React and the router change rarely: a separate chunk stays cached across content releases.
    rolldownOptions: isSsrBuild
      ? {}
      : {
          output: {
            codeSplitting: { groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/ }] },
          },
        },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/**/__tests__/fixtures/**', 'src/entry-*.tsx'],
      reporter: ['text-summary', 'html', 'lcov'],
      // Floors just under today's figures (unit tests only; Playwright covers the rest). Raise, never lower.
      thresholds: { statements: 82, branches: 76, functions: 73, lines: 84 },
    },
  },
}));
