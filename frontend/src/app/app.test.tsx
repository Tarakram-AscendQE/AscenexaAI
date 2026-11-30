import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { headHtml } from './head';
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
    expect(home).toContain('<title>AscenexaAI: AI development and engineering</title>');
    expect(home).toContain('application/ld+json');
    expect(headHtml(routeFor('/about'))).not.toContain('ld+json');
    // No VITE_SITE_URL in tests: no canonical link until the domain is set.
    expect(home).not.toContain('rel="canonical"');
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
