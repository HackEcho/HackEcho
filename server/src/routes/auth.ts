import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { db, now, nextId, tx, CI } from '../db.js';
import { signToken, setAuthCookie, clearAuthCookie, requireAuth } from '../middleware.js';
import { getUser, publicProfile } from '../lib/users.js';
import { applyOwnerRole } from '../seed.js';
import { checkConditionalBadges } from '../lib/progress.js';

const router = Router();

const usernameRe = /^[A-Za-z0-9_]{3,20}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signupSchema = z.object({
  username: z.string().regex(usernameRe, 'Username must be 3-20 characters: letters, numbers, or underscores.'),
  email: z.string().regex(emailRe, 'That email address does not look right.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

function sessionPayload(u: any) {
  return { ...publicProfile(u), email: u.email, emailOptIn: u.email_opt_in === 0 ? 0 : 1 };
}

router.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { username, email, password } = parsed.data;
  const emailClean = email.toLowerCase().trim();
  const [existingName, existingEmail] = await Promise.all([
    db.collection('users').findOne({ username }, { projection: { _id: 1 }, collation: CI }),
    db.collection('users').findOne({ email: emailClean }, { projection: { _id: 1 } }),
  ]);
  if (existingName || existingEmail) {
    res.status(409).json({
      error: existingName ? 'That username is already taken.' : 'An account with that email already exists.',
    });
    return;
  }
  const hash = bcrypt.hashSync(password, 10);
  const ts = now();
  const id = await nextId('users');
  await db.collection('users').insertOne({
    _id: id,
    username,
    email: emailClean,
    password_hash: hash,
    google_id: null,
    avatar: 'bot',
    avatar_bg: 'violet',
    role: 'user',
    xp: 0,
    total_xp_earned: 0,
    streak: 0,
    best_streak: 0,
    last_activity: null,
    leaderboard_visible: 1,
    email_opt_in: 1,
    suspended: 0,
    suspended_until: null,
    suspension_reason: null,
    bio: '',
    created_at: ts,
    updated_at: ts,
  });
  await applyOwnerRole();
  const u = await getUser(id);
  if (!u) {
    res.status(500).json({ error: 'Failed to create account.' });
    return;
  }
  setAuthCookie(res, signToken(id));
  res.json({ user: sessionPayload(u) });
});

router.post('/login', async (req, res) => {
  const parsed = z.object({ email: z.string(), password: z.string() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter your email and password.' });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();
  const u: any = await db.collection('users').findOne({ email });
  if (!u || !u.password_hash) {
    res.status(401).json({ error: 'No account found for that email.' });
    return;
  }
  if (!bcrypt.compareSync(parsed.data.password, u.password_hash)) {
    res.status(401).json({ error: 'Wrong password. Give it another shot.' });
    return;
  }
  if (u.suspended) {
    res.status(403).json({ error: 'This account is suspended.' });
    return;
  }
  setAuthCookie(res, signToken(u._id));
  res.json({ user: sessionPayload({ ...u, id: u._id }) });
});

const googleClient = process.env.GOOGLE_CLIENT_ID ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID) : null;

router.post('/google', async (req, res) => {
  const credential = (req.body?.credential as string) || '';
  if (!googleClient || !credential) {
    res.status(400).json({ error: 'Google sign-in is not configured on this server.' });
    return;
  }
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email) {
      res.status(401).json({ error: 'Google could not verify that login.' });
      return;
    }
    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    let u: any = await db.collection('users').findOne({ google_id: googleId });
    if (!u) u = await db.collection('users').findOne({ email });

    if (u) {
      if (u.suspended) {
        res.status(403).json({ error: 'This account is suspended.' });
        return;
      }
      if (!u.google_id) {
        await db.collection('users').updateOne({ _id: u._id }, { $set: { google_id: googleId } });
      }
      setAuthCookie(res, signToken(u._id));
      res.json({ user: sessionPayload({ ...u, id: u._id }) });
      return;
    }

    let base = (payload.name || email.split('@')[0]).replace(/[^A-Za-z0-9_]/g, '').slice(0, 20) || 'echo';
    let username = base;
    let n = 1;
    while (await db.collection('users').findOne({ username }, { projection: { _id: 1 }, collation: CI })) {
      username = `${base.slice(0, 16)}${n++}`;
    }
    const ts = now();
    const id = await nextId('users');
    await db.collection('users').insertOne({
      _id: id,
      username,
      email,
      google_id: googleId,
      password_hash: null,
      avatar: 'bot',
      avatar_bg: 'violet',
      role: 'user',
      xp: 0,
      total_xp_earned: 0,
      streak: 0,
      best_streak: 0,
      last_activity: null,
      leaderboard_visible: 1,
      email_opt_in: 1,
      suspended: 0,
      suspended_until: null,
      suspension_reason: null,
      bio: '',
      created_at: ts,
      updated_at: ts,
    });
    await applyOwnerRole();
    const created = await getUser(id);
    setAuthCookie(res, signToken(id));
    res.json({ user: sessionPayload(created) });
  } catch (e) {
    res.status(401).json({ error: 'Google sign-in failed. Please try again.' });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const u = await getUser(req.user!.id);
  if (!u) {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Session expired.' });
    return;
  }
  res.json({ user: sessionPayload(u) });
});

router.post('/sync-guest', requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const body = req.body ?? {};
  const saves = Array.isArray(body.saves) ? body.saves : [];
  const solved = Array.isArray(body.solved) ? body.solved : [];

  await tx(async () => {
    for (const save of saves) {
      if (typeof save?.slug !== 'string' || typeof save?.code !== 'string') continue;
      const level: any = await db.collection('levels').findOne({ slug: save.slug }, { projection: { _id: 1 } });
      if (!level) continue;
      await db.collection('code_saves').updateOne(
        { user_id: userId, level_id: level._id },
        { $set: { code: save.code, updated_at: now() } },
        { upsert: true },
      );
    }
    for (const slug of solved) {
      const level: any = await db.collection('levels').findOne({ slug }, { projection: { _id: 1, xp: 1 } });
      if (!level) continue;
      const existing: any = await db.collection('user_levels').findOne({ user_id: userId, level_id: level._id });
      if (existing?.status === 'solved') continue;
      const solvedTs = now();
      await db.collection('user_levels').updateOne(
        { user_id: userId, level_id: level._id },
        {
          $set: { status: 'solved', hints_used: 0, xp_earned: level.xp, solved_at: solvedTs, updated_at: solvedTs },
        },
        { upsert: true },
      );
    }
  });

  if (solved.length > 0) {
    const agg = await db
      .collection('user_levels')
      .aggregate([
        { $match: { user_id: userId, status: 'solved' } },
        { $group: { _id: null, total: { $sum: '$xp_earned' } } },
      ])
      .toArray();
    const total = agg[0]?.total ?? 0;
    await db.collection('users').updateOne({ _id: userId }, { $set: { xp: total, total_xp_earned: total } });
    await checkConditionalBadges(userId);
  }

  res.json({ ok: true });
});

router.post('/change-password', requireAuth, async (req, res) => {
  const parsed = z.object({ current: z.string(), next: z.string().min(6) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }
  const u: any = await db.collection('users').findOne({ _id: req.user!.id });
  if (!u || !u.password_hash) {
    res.status(400).json({ error: 'This account does not use a password.' });
    return;
  }
  if (!bcrypt.compareSync(parsed.data.current, u.password_hash)) {
    res.status(401).json({ error: 'Current password is wrong.' });
    return;
  }
  await db.collection('users').updateOne({ _id: u._id }, { $set: { password_hash: bcrypt.hashSync(parsed.data.next, 10) } });
  res.json({ ok: true });
});

export default router;
