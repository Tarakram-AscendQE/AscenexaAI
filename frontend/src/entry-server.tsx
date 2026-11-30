/**
 * Build-time renderer. scripts/prerender.ts calls render() once per route and writes static HTML,
 * so every page works without JavaScript and is fully indexable. Never shipped to the browser.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { App } from '@/app/App';
import { headHtml } from '@/app/head';
import { ROUTES, type AppRoute } from '@/app/routes';
import { site } from '@/config/site';

export { ROUTES, site };

async function streamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let out = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out += decoder.decode(value, { stream: true });
  }
  return out + decoder.decode();
}

export async function render(route: AppRoute): Promise<{ html: string; head: string }> {
  // The not-found page is rendered at an address that matches no route; routes with parameters at renderAt.
  const location = route.path === '*' ? '/__not-found__' : (route.renderAt ?? route.path);
  const app = (
    <StrictMode>
      <StaticRouter location={location}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
  // Pass 1 waits for code-split routes (React.lazy) to load. Its output is discarded: streaming output
  // can move large sections into hidden blocks revealed by inline scripts, which the CSP forbids.
  await streamToString((await prerender(app)).prelude);
  // Pass 2: everything is loaded, so a synchronous render gives complete, script-free HTML.
  return { html: renderToString(app), head: headHtml(route) };
}
