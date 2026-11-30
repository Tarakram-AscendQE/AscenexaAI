/**
 * Studio sign-in. Accounts live in the `admin_users` table with bcrypt password hashes; a signed
 * JWT (Authorization: Bearer) authorises the write endpoints. There is no sign-up endpoint:
 * accounts are created with `npm run admin:create`.
 */
import bcrypt from 'bcryptjs';
import { Router, type RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { Config } from '../config.ts';
import type { UserRepository } from '../blogs/repository.ts';
import { HttpError, badRequest, unavailable } from '../http/errors.ts';

export interface SessionUser {
  id: number;
  username: string;
}

declare module 'express-serve-static-core' {
  interface Locals {
    user?: SessionUser;
  }
}

/** "nag@example.com" -> "Nag". */
export const displayName = (username: string) => {
  const raw = username.includes('@') ? username.split('@')[0]! : username;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
};

// A real hash, so unknown usernames take as long to reject as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

export function signToken(user: SessionUser, cfg: Config): string {
  return jwt.sign({ username: user.username }, cfg.jwt.secret, {
    subject: String(user.id),
    expiresIn: cfg.jwt.expiresIn as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function requireAuth(cfg: Config): RequestHandler {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
      next(new HttpError(401, 'Please sign in to the studio.'));
      return;
    }
    try {
      const payload = jwt.verify(token, cfg.jwt.secret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      const id = Number(payload.sub);
      if (!Number.isInteger(id) || typeof payload.username !== 'string') throw new Error('bad payload');
      res.locals.user = { id, username: payload.username };
      next();
    } catch {
      next(new HttpError(401, 'Your session has expired. Please sign in again.'));
    }
  };
}

/** Fixed-window limit on failed sign-ins per client address. In-process: one API instance. */
export function loginLimiter(max = 10, windowMs = 15 * 60_000) {
  const hits = new Map<string, { count: number; until: number }>();
  return {
    check(key: string) {
      const now = Date.now();
      const h = hits.get(key);
      if (h && h.until > now && h.count >= max) throw new HttpError(429, 'Too many sign-in attempts. Wait a few minutes and try again.');
    },
    fail(key: string) {
      const now = Date.now();
      const h = hits.get(key);
      if (!h || h.until <= now) hits.set(key, { count: 1, until: now + windowMs });
      else h.count++;
      if (hits.size > 10_000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
    },
    reset(key: string) {
      hits.delete(key);
    },
  };
}

export function authRouter(cfg: Config, users: UserRepository | null): Router {
  const router = Router();
  const limiter = loginLimiter();

  router.post('/login', async (req, res) => {
    const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password) throw badRequest('Enter both your username and password.');
    if (username.length > 255 || password.length > 200) throw badRequest('Username or password is too long.');
    if (!users) throw unavailable();

    const key = req.ip ?? 'unknown';
    limiter.check(key);
    const user = await users.findByUsername(username);
    const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) {
      limiter.fail(key);
      throw new HttpError(401, 'That username and password do not match.');
    }
    if (!user.is_active) throw new HttpError(403, 'This account is switched off. Ask an administrator to turn it back on.');
    limiter.reset(key);

    const session = { id: user.user_id, username: user.username };
    const token = signToken(session, cfg);
    res.json({
      success: true,
      session: { id: session.id, username: session.username, displayName: displayName(session.username), role: 'admin', token, loginTime: Date.now() },
    });
  });

  // Tokens are stateless: signing out is discarding the token in the browser.
  router.post('/logout', (_req, res) => {
    res.json({ success: true });
  });

  router.get('/me', requireAuth(cfg), (_req, res) => {
    const u = res.locals.user!;
    res.json({ success: true, data: { id: u.id, username: u.username, displayName: displayName(u.username), role: 'admin' } });
  });

  return router;
}
