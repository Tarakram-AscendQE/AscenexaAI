/**
 * Error responses. Every API error has the same JSON shape: { success: false, message }.
 * Unexpected errors are logged and answered with a generic message, so internals never leak.
 */
import type { ErrorRequestHandler, RequestHandler } from 'express';

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (message: string) => new HttpError(400, message);
export const notFound = (message: string) => new HttpError(404, message);
export const unavailable = () => new HttpError(503, 'The blog database is not available yet. Try again later.');

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, message: 'Not found.' });
};

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }
  // Body parser and multer errors carry a status and a safe message.
  const e = err as { status?: unknown; statusCode?: unknown; type?: unknown; code?: unknown; message?: unknown };
  const status = typeof e.status === 'number' ? e.status : typeof e.statusCode === 'number' ? e.statusCode : 500;
  if (e.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ success: false, message: 'That image is too large.' });
    return;
  }
  if (status >= 400 && status < 500) {
    res.status(status).json({ success: false, message: status === 413 ? 'The request is too large.' : 'The request could not be read.' });
    return;
  }
  console.error('[api] Unexpected error:', err);
  res.status(500).json({ success: false, message: 'Something went wrong on our side. Please try again.' });
};
