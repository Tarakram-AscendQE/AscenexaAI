/**
 * The Express application. Built from its dependencies so tests can run it against the in-memory
 * store; server.ts wires in the real ones.
 */
import compression from 'compression';
import express, { type Express, type RequestHandler } from 'express';
import type { Config } from './config.ts';
import { authRouter } from './auth/auth.ts';
import type { BlogRepository, UserRepository } from './blogs/repository.ts';
import { blogRouter } from './blogs/routes.ts';
import { apiNotFound, errorHandler } from './http/errors.ts';
import { siteRouter } from './site.ts';
import type { ImageStore } from './uploads/storage.ts';
import { uploadRouter } from './uploads/routes.ts';

export interface AppDeps {
  config: Config;
  /** null when no database is configured: blog routes answer 503. */
  blogs: BlogRepository | null;
  users: UserRepository | null;
  images: ImageStore;
  /** The built website (frontend/dist) to serve as well, for single-app hosts such as GoDaddy. */
  siteDir?: string | null;
}

// API answers are JSON (or images): nothing they return should be rendered as a page or framed.
const apiHeaders: RequestHandler = (_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
  });
  next();
};

export function createApp({ config, blogs, users, images, siteDir }: AppDeps): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('etag', false);
  // Must come before the routes. Compresses text (pages, JS, CSS, JSON); images are already compressed and skipped.
  app.use(compression());

  app.get('/healthz', apiHeaders, (_req, res) => {
    res.type('text/plain').send('ok\n');
  });

  // Article images kept by this API. Their names are random and never reused, so they cache for a year.
  const imageHeaders = { 'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'same-origin' };
  if (images.kind === 'database') {
    app.get(`${config.uploads.baseUrl}/:name`, apiHeaders, async (req, res, next) => {
      const image = await images.read(req.params.name as string);
      if (!image) {
        next(); // Not in the database: try the disk below (images uploaded before they moved there).
        return;
      }
      res.set({ ...imageHeaders, 'Content-Type': image.contentType, 'Content-Length': String(image.data.length) });
      res.end(req.method === 'HEAD' ? undefined : image.data);
    });
  }
  if (images.kind !== 'object-storage') {
    app.use(
      config.uploads.baseUrl,
      apiHeaders,
      express.static(config.uploads.dir, {
        index: false,
        dotfiles: 'deny',
        fallthrough: false,
        setHeaders: (res) => res.set(imageHeaders),
      }),
    );
  }

  const api = express.Router();
  // Large enough for a long article with a base64 image; uploads proper go through multer.
  api.use(express.json({ limit: '20mb' }));
  api.get('/health', (_req, res) => {
    res.json({ success: true, status: 'healthy', database: blogs ? 'configured' : 'not-configured', images: images.kind });
  });
  api.use('/auth', authRouter(config, users));
  api.use('/blogs', blogRouter(config, blogs, images));
  api.use('/upload', uploadRouter(config, images));
  api.use(apiNotFound);

  app.use('/api', apiHeaders, api);
  if (siteDir) app.use(siteRouter(siteDir, { hsts: config.production }));
  app.use(apiHeaders, apiNotFound);
  app.use(errorHandler);
  return app;
}
