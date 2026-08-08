import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db, row } from './db.js';
import { isSuspended } from './lib/users.js';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me-hackecho';

export function signToken(userId: number): string {
  return jwt.sign({ sub: userId }, SECRET, { expiresIn: '30d' });
}

export function setAuthCookie(res: Response, token: string) {
  const secure = process.env.NODE_ENV === 'production';
  res.cookie('he_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: 1000 * 60 * 60 * 24 * 30,
    path: '/',
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie('he_token', { path: '/' });
}

export interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  role: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

export function getUserId(req: Request): number | null {
  const token = req.cookies?.he_token;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET) as { sub?: string | number };
    return payload.sub ? Number(payload.sub) : null;
  } catch {
    return null;
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const id = getUserId(req);
    if (id) {
      const doc = await db.collection('users').findOne({ _id: id });
      const u = row<{ id: number; username: string; email: string | null; role: string } | undefined>(doc);
      if (u && !isSuspended(u as any)) {
        req.user = { id: u.id, username: u.username, email: u.email, role: u.role };
      }
    }
    next();
  } catch (e) {
    next(e);
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admins only.' });
    return;
  }
  next();
}
