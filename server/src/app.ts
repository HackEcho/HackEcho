import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import { optionalAuth } from './middleware.js';
import authRoutes from './routes/auth.js';
import progressRoutes from './routes/progress.js';
import userRoutes from './routes/users.js';
import socialRoutes from './routes/social.js';
import leaderboardRoutes from './routes/leaderboard.js';
import adminRoutes from './routes/admin.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  app.use(optionalAuth);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, name: 'hackecho', time: Date.now() });
  });

  app.get('/api/config', (_req, res) => {
    res.json({
      googleClientId: process.env.GOOGLE_CLIENT_ID ?? null,
      ownerEmail: process.env.ADMIN_EMAIL ?? null,
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', progressRoutes);
  app.use('/api', socialRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/users', userRoutes);

  // Serve built web assets (if present)
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const webDist = path.join(__dirname, '../../web/dist');
    app.use(express.static(webDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  } catch (err) {
    // ignore if static files aren't available in some environments
  }

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err?.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: err?.message ?? 'Something went wrong.' });
  });

  return app;
}
