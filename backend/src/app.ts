/**
 * The Express application. Built from its dependencies so tests can run it against the in-memory
 * store; server.ts wires in the real ones.
 */
import express, { type Express } from 'express';
import type { Config } from './config.ts';
import { authRouter } from './auth/auth.ts';
import type { BlogRepository, UserRepository } from './blogs/repository.ts';
import { blogRouter } from './blogs/routes.ts';
import { apiNotFound, errorHandler } from './http/errors.ts';
import type { ImageStore } from './uploads/storage.ts';
import { uploadRouter } from './uploads/routes.ts';

export interface AppDeps {
  config: Config;
  /** null when no database is configured: blog routes answer 503. */
  blogs: BlogRepository | null;
  users: UserRepository | null;
  images: ImageStore;
}

export function createApp({ config, blogs, users, images }: AppDeps): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('etag', false);

  // The API returns JSON only; nothing it sends should be rendered or framed by a browser.
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    });
    next();
  });

  app.get('/healthz', (_req, res) => {
    res.type('text/plain').send('ok\n');
  });

  // Locally stored article images. Their names are random and never reused, so they cache for a year.
  if (images.kind === 'local') {
    app.use(
      config.uploads.baseUrl,
      express.static(config.uploads.dir, {
        index: false,
        dotfiles: 'deny',
        fallthrough: false,
        setHeaders: (res) => {
          res.set('Cache-Control', 'public, max-age=31536000, immutable');
          res.set('Cross-Origin-Resource-Policy', 'same-origin');
        },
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

  app.use('/api', api);
  app.use(apiNotFound);
  app.use(errorHandler);
  return app;
}
