import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from '@/app/App';
import { routeFor } from '@/app/routes';
import '@/styles/index.css';

// Old static-site addresses (/solutions.html) and trailing slashes map onto the clean route.
const { pathname, search, hash } = window.location;
const clean = pathname
  .replace(/\/index\.html$/, '/')
  .replace(/\.html$/, '')
  .replace(/(.)\/+$/, '$1');
if (clean !== pathname) window.history.replaceState(null, '', clean + search + hash);

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

async function start() {
  if (container.hasChildNodes()) {
    // Pre-rendered page: load any code-split route first so hydration matches the server HTML.
    await routeFor(window.location.pathname).preload?.();
    hydrateRoot(container, app);
  } else {
    // Development server: nothing was pre-rendered.
    createRoot(container).render(app);
  }
}

void start();
