import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { applyHead, headHtml } from './head';
import { ROUTES, routeFor } from './routes';

describe('routes', () => {
  it('maps clean, trailing-slash and old .html addresses to the same page', () => {
    for (const p of ['/solutions', '/solutions/', '/solutions.html']) expect(routeFor(p).id).toBe('solutions');
    expect(routeFor('/index.html').id).toBe('home');
    expect(routeFor('/').id).toBe('home');
    expect(routeFor('/nope').id).toBe('not-found');
  });

  it('serves every article address from the article route, and keeps the studio out of search results', () => {
    expect(routeFor('/blogs').id).toBe('blogs');
    expect(routeFor('/blogs/why-pilots-fail').id).toBe('blog-article');
    expect(routeFor('/blogs/a/b').id).toBe('not-found');
    expect(routeFor('/blogs/login').id).toBe('studio');
    expect(headHtml(routeFor('/blogs/login'))).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(headHtml(routeFor('/blogs'))).not.toContain('noindex');
  });

  it('gives every page a unique title, a description and an output file', () => {
    expect(new Set(ROUTES.map((r) => r.meta.title)).size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((r) => r.file)).size).toBe(ROUTES.length);
    for (const r of ROUTES) {
      expect(r.meta.title.length).toBeLessThanOrEqual(65);
      expect(r.meta.description.length).toBeLessThanOrEqual(160);
    }
  });

  it('writes escaped head tags, with structured data on the home page only', () => {
    const home = headHtml(routeFor('/'));
    expect(home).toContain('<title>AscenexaAI | AI Development &amp; Engineering for Enterprises</title>');
    expect(home).toContain('application/ld+json');
    expect(headHtml(routeFor('/about'))).not.toContain('ld+json');
  });

  it('links each public page to its canonical address, without the build being given one', () => {
    // No VITE_SITE_URL in tests: the address kept in src/config/site.ts.
    expect(headHtml(routeFor('/'))).toContain('<link rel="canonical" href="https://ascenexaai.com/">');
    const about = headHtml(routeFor('/about/'));
    // Without a trailing slash: the server redirects /about/ to /about.
    expect(about).toContain('<link rel="canonical" href="https://ascenexaai.com/about">');
    expect(about).toContain('<meta property="og:url" content="https://ascenexaai.com/about">');
    expect(about).toContain('<meta name="robots" content="index, follow">');
    const login = headHtml(routeFor('/blogs/login'));
    expect(login).not.toContain('rel="canonical"');
    expect(login).not.toContain('index, follow');
  });

  it('keeps the canonical link and robots tag right while moving between pages', () => {
    applyHead(routeFor('/blogs/login'));
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    applyHead(routeFor('/services'));
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://ascenexaai.com/services');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });
});

describe('layout', () => {
  it('marks the current page in the main navigation', () => {
    render(
      <MemoryRouter initialEntries={['/services']}>
        <App />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav.querySelector('[aria-current="page"]')).toHaveTextContent('Services');
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });

  it('opens and closes the menu, including with Escape', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    const toggle = screen.getByRole('button', { name: 'Menu' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveTextContent('Close');
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('shows the not-found page for unknown addresses', () => {
    render(
      <MemoryRouter initialEntries={['/missing']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('This page is not here.');
  });
});
