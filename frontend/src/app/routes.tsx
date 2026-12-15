import { lazy, type ComponentType } from 'react';
import { matchPath } from 'react-router';
import AboutPage from '@/pages/AboutPage';
import AiDlcPage from '@/pages/AiDlcPage';
import ContactPage from '@/pages/ContactPage';
import CookiePolicyPage from '@/pages/CookiePolicyPage';
import HomePage from '@/pages/HomePage';
import NotFoundPage from '@/pages/NotFoundPage';
import PrivacyPage from '@/pages/PrivacyPage';
import ServicesPage from '@/pages/ServicesPage';
import SolutionsPage from '@/pages/SolutionsPage';

export interface PageMeta {
  title: string;
  description: string;
}

export interface AppRoute {
  id: string;
  /** URL path. `*` is the not-found page. */
  path: string;
  /** File written by the pre-renderer, relative to dist/. */
  file: string;
  meta: PageMeta;
  Component: ComponentType;
  /** Load the route's code ahead of hydration (for code-split routes). */
  preload?: () => Promise<unknown>;
  /** Listed in sitemap.xml. */
  indexable: boolean;
  /** Ask search engines not to index the page at all (the studio). */
  noindex?: boolean;
  /** Address to pre-render a route with parameters at (its static shell). */
  renderAt?: string;
}

// The Decision Grade tool is the heaviest page; it is split into its own chunk.
const loadDecisionGrade = () => import('@/pages/DecisionGradePage');
const DecisionGradePage = lazy(loadDecisionGrade);
// The blog pages fetch their articles from the API; each is its own small chunk.
const loadBlogs = () => import('@/pages/BlogsPage');
const BlogsPage = lazy(loadBlogs);
const loadArticle = () => import('@/pages/BlogArticlePage');
const BlogArticlePage = lazy(loadArticle);
// The studio carries the rich-text editor: only signed-in authors download it.
const loadStudio = () => import('@/pages/StudioPage');
const StudioPage = lazy(loadStudio);

export const ROUTES: readonly AppRoute[] = [
  {
    id: 'home',
    path: '/',
    file: 'index.html',
    indexable: true,
    Component: HomePage,
    meta: {
      /*title: 'AscenexaAI: AI development and engineering',
      description: 'AI products, business solutions and AI-DLC engineering for GCCs in India, startups and enterprise IT. Build useful AI. Make it dependable.',*/
      title: 'AscenexaAI | AI Development & Engineering for Enterprises',
      description: 'Build useful AI with AscenexaAI. Explore AI product development, agentic workflows, AI-DLC engineering and enterprise AI solutions for GCCs, startups and enterprises.',
    },
  },
  {
    id: 'solutions',
    path: '/solutions',
    file: 'solutions.html',
    indexable: true,
    Component: SolutionsPage,
    meta: {
      title: 'Solutions: Pursuit Desk, Qivvera and more | AscenexaAI',
      description:
        'Pursuit Desk, Qivvera and eight solution areas across growth, AI operations and dependable engineering. Each one shows where it stands today.',
    },
  },
  {
    id: 'ai-dlc',
    path: '/ai-dlc',
    file: 'ai-dlc.html',
    indexable: true,
    Component: AiDlcPage,
    meta: {
      title: 'AI-DLC harness engineering and skill programs | AscenexaAI',
      description:
        'Custom AI-DLC harness engineering and skill programs. Bring AI into planning, building, testing and operating software, with people accountable.',
    },
  },
  {
    id: 'services',
    path: '/services',
    file: 'services.html',
    indexable: true,
    Component: ServicesPage,
    meta: {
      title: 'AI engineering services | AscenexaAI',
      description:
        'AI product development, agentic workflow engineering, enterprise integration and modernisation, and AI assurance. Engagements that start with a real workflow.',
    },
  },
  {
    id: 'decision-grade',
    path: '/decision-grade',
    file: 'decision-grade.html',
    indexable: true,
    Component: DecisionGradePage,
    preload: loadDecisionGrade,
    meta: {
      title: 'Decision Grade: is your AI bet decision-grade? | AscenexaAI',
      description:
        'A free tool for CIOs, CTOs and strategy leads. Seven questions give a first read; a full pass gives a verdict, a payback month and a decision brief.',
    },
  },
  {
    id: 'blogs',
    path: '/blogs',
    file: 'blogs.html',
    indexable: true,
    Component: BlogsPage,
    preload: loadBlogs,
    meta: {
      title: 'Blog: notes from the build | AscenexaAI',
      description: 'Field notes, guides and case studies on AI products, agentic workflows and AI-DLC engineering, from the people doing the work.',
    },
  },
  {
    id: 'blog-article',
    path: '/blogs/:slug',
    // One static shell serves every article (nginx and the preview server fall back to it).
    file: 'blog-article.html',
    renderAt: '/blogs/__article__',
    indexable: false,
    Component: BlogArticlePage,
    preload: loadArticle,
    meta: {
      title: 'Blog | AscenexaAI',
      description: 'An article from the AscenexaAI blog on AI products, agentic workflows and AI-DLC engineering.',
    },
  },
  {
    id: 'studio',
    // The previous site's address for the blog sign-in. /studio redirects here.
    path: '/blogs/login',
    file: 'blogs/login.html',
    indexable: false,
    noindex: true,
    Component: StudioPage,
    preload: loadStudio,
    meta: { title: 'Blog studio | AscenexaAI', description: 'Sign in to write and publish articles on the AscenexaAI blog.' },
  },
  {
    id: 'about',
    path: '/about',
    file: 'about.html',
    indexable: true,
    Component: AboutPage,
    meta: {
      title: 'About AscenexaAI: useful AI, dependable engineering',
      description:
        'AscenexaAI is an AI development and engineering firm led by NAG Pusuluri. Our purpose, our commitments and how we keep claims within the evidence.',
    },
  },
  {
    id: 'contact',
    path: '/contact',
    file: 'contact.html',
    indexable: true,
    Component: ContactPage,
    meta: {
      title: 'Contact AscenexaAI',
      description: 'Start a conversation with AscenexaAI about an AI product idea, a business workflow or an AI-DLC ambition.',
    },
  },
  {
    id: 'privacy',
    path: '/privacy',
    file: 'privacy.html',
    indexable: true,
    Component: PrivacyPage,
    meta: {
      title: 'Privacy | AscenexaAI',
      description: 'Read the AscenexaAI Cookie Policy and manage your cookie preferences. Decision Grade keeps your data in your browser.',
    },
  },
  {
    id: 'cookie-policy',
    path: '/cookie-policy',
    file: 'cookie-policy.html',
    indexable: true,
    Component: CookiePolicyPage,
    meta: {
      title: 'Cookie Policy | AscenexaAI',
      description: 'Read the AscendQE Cookie Policy to understand how we use cookies and similar technologies, and how you can manage your preferences.',
    },
  },
  {
    id: 'not-found',
    path: '*',
    file: '404.html',
    indexable: false,
    Component: NotFoundPage,
    meta: { title: 'Page not found | AscenexaAI', description: 'This page is not here.' },
  },
];

const NOT_FOUND = ROUTES.find((r) => r.path === '*')!;

/** The route for a pathname. Tolerates a trailing slash and the old `.html` addresses. */
export function routeFor(pathname: string): AppRoute {
  const p =
    pathname
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/(.)\/+$/, '$1') || '/';
  return ROUTES.find((r) => r.path === p) ?? ROUTES.find((r) => r.path.includes(':') && matchPath(r.path, p)) ?? NOT_FOUND;
}

// routes.tsx — add to PageMeta interface (around line 13-16)
export interface PageMeta {
  title: string;
  description: string;
  canonical?: string;   // <-- add this
}

