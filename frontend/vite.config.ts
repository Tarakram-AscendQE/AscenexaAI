import { fileURLToPath, URL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

const pageMeta: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'AscenexaAI | AI Development & Engineering for Enterprises',
    description:
      'Build useful AI with AscenexaAI. Explore AI product development, agentic workflows, AI-DLC engineering and enterprise AI solutions for GCCs, startups and enterprises.',
  },
  '/solutions': {
    title: 'Solutions: Pursuit Desk, Qivvera and more | AscenexaAI',
    description:
      'Pursuit Desk, Qivvera and eight solution areas across growth, AI operations and dependable engineering. Each one shows where it stands today.',
  },
  '/ai-dlc': {
    title: 'AI-DLC harness engineering and skill programs | AscenexaAI',
    description:
      'Custom AI-DLC harness engineering and skill programs. Bring AI into planning, building, testing and operating software, with people accountable.',
  },
  '/services': {
    title: 'AI engineering services | AscenexaAI',
    description:
      'AI product development, agentic workflow engineering, enterprise integration and modernisation, and AI assurance. Engagements that start with a real workflow.',
  },
  '/decision-grade': {
    title: 'Decision Grade: is your AI bet decision-grade? | AscenexaAI',
    description:
      'A free tool for CIOs, CTOs and strategy leads. Seven questions give a first read; a full pass gives a verdict, a payback month and a decision brief.',
  },
  '/blogs': {
    title: 'Blog: notes from the build | AscenexaAI',
    description:
      'Field notes, guides and case studies on AI products, agentic workflows and AI-DLC engineering, from the people doing the work.',
  },
  '/about': {
    title: 'About AscenexaAI: useful AI, dependable engineering',
    description:
      'AscenexaAI is an AI development and engineering firm led by NAG Pusuluri. Our purpose, our commitments and how we keep claims within the evidence.',
  },
  '/contact': {
    title: 'Contact AscenexaAI',
    description:
      'Start a conversation with AscenexaAI about an AI product idea, a business workflow or an AI-DLC ambition.',
  },
  '/privacy': {
    title: 'Privacy | AscenexaAI',
    description:
      'Read the AscenexaAI Cookie Policy and manage your cookie preferences. Decision Grade keeps your data in your browser.',
  },
};

const devHead: Plugin = {
  name: 'dev-route-head',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();

      const rawPath = new URL(req.url ?? '/', 'http://localhost').pathname;
      const pathname = rawPath === '/index.html' ? '/' : rawPath.replace(/\/+$/, '') || '/';
      if (!pageMeta[pathname]) return next();

      try {
        const template = await readFile(resolve(server.config.root, 'index.html'), 'utf8');
        const html = await server.transformIndexHtml(pathname, template);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : html);
      } catch (error) {
        next(error instanceof Error ? error : new Error(String(error)));
      }
    });
  },
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const rawPath = new URL(ctx.path, 'http://localhost').pathname;
      const pathname =
        rawPath === '/index.html' ? '/' : rawPath.replace(/\/+$/, '') || '/';
      const page = pageMeta[pathname];

      if (!page) return html;

      const gtmScripts = html.match(
        /<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-WDLL75BR"><\/script>\s*<script>\s*window\.dataLayer[\s\S]*?<\/script>/,
      )?.[0];
      if (gtmScripts) {
        html = html.replace(gtmScripts, '');
        html = html.replace(/<head\b[^>]*>/i, (headTag) => `${headTag}\n    ${gtmScripts}`);
      }

      const canonical = `https://ascenexaai.com${pathname === '/' ? '/' : `${pathname}/`}`;
      const tags = [
        `<title>${page.title.replace(/&/g, '&amp;')}</title>`,
        `<meta name="description" content="${page.description}">`,
        '<meta name="robots" content="index, follow">',
        `<link rel="canonical" href="${canonical}">`,
        '<meta property="og:site_name" content="AscenexaAI">',
        `<meta property="og:url" content="${canonical}">`,
        `<meta property="og:description" content="${page.description}">`,
        '<meta name="twitter:card" content="summary_large_image">',
      ];

      return html.replace('<!--app-head-->', tags.join('\n'));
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
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: false,
      },
      '/uploads': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: false,
      },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsDir: 'static',
    emptyOutDir: true,
    rolldownOptions: isSsrBuild
      ? {}
      : {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'vendor',
                  test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/,
                },
              ],
            },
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
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/**/__tests__/fixtures/**',
        'src/entry-*.tsx',
      ],
      reporter: ['text-summary', 'html', 'lcov'],
      thresholds: {
        statements: 82,
        branches: 76,
        functions: 73,
        lines: 84,
      },
    },
  },
}));
