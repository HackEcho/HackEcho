import { Router } from 'express';
import { z } from 'zod';
import { db, now, CI } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware.js';
import { getUser, publicProfile } from '../lib/users.js';
import { hasDeclinedRequest, isBlocked, isFriend } from '../lib/progress.js';

const router = Router();

const usernameRe = /^[A-Za-z0-9_]{3,20}$/;

async function userSummary(id: number) {
  const u = await getUser(id);
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    avatar: u.avatar,
    avatarBg: u.avatar_bg,
    role: u.role,
    xp: u.xp,
    level: publicProfile(u).level,
    streak: u.streak,
  };
}

router.get('/search', requireAuth, async (req, res) => {
  const q = String(req.query.q ?? '').trim().slice(0, 30);
  if (!q) {
    res.json({ users: [] });
    return;
  }
  const rows = await db
    .collection('users')
    .find({ username: { $regex: q, $options: 'i' }, _id: { $ne: req.user!.id } })
    .sort({ total_xp_earned: -1 })
    .limit(10)
    .toArray();
  res.json({
    users: rows.map((r) => ({
      id: r._id,
      username: r.username,
      avatar: r.avatar,
      avatarBg: r.avatar_bg,
      role: r.role,
      xp: r.xp,
      streak: r.streak,
    })),
  });
});

router.get('/:username', optionalAuth, async (req, res) => {
  const u: any = await db.collection('users').findOne({ username: req.params.username }, { collation: CI });
  if (!u) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }

  const ubRows = await db
    .collection('user_badges')
    .find({ user_id: u._id })
    .sort({ earned_at: 1 })
    .toArray();
  const badgeIds = ubRows.map((b) => b.badge_id);
  let badgeMap = new Map<number, any>();
  if (badgeIds.length > 0) {
    const badges = await db.collection('badges').find({ _id: { $in: badgeIds } }).toArray();
    badgeMap = new Map(badges.map((b) => [b._id, b]));
  }
  const badgeRows = ubRows
    .map((b) => badgeMap.get(b.badge_id))
    .filter(Boolean)
    .map((b: any) => ({ key: b.key, title: b.title, description: b.description, icon: b.icon }));

  const tracks = await db.collection('tracks').find().sort({ _id: 1 }).toArray();
  const trackProgress: any[] = [];
  for (const t of tracks) {
    const levelIds = (
      await db.collection('levels').find({ track_id: t._id }, { projection: { _id: 1 } }).toArray()
    ).map((l) => l._id);
    const total = levelIds.length;
    const solved =
      levelIds.length > 0
        ? await db.collection('user_levels').countDocuments({
            user_id: u._id,
            status: 'solved',
            level_id: { $in: levelIds },
          })
        : 0;
    trackProgress.push({ key: t.key, title: t.title, solved, total });
  }

  let relationship: any = { isSelf: false, isFriend: false, isBlocked: false, blockedBy: false, request: 'none' };
  if (req.user && req.user.id !== u._id) {
    const [friend, blocked, blockedBy, out, inc] = await Promise.all([
      isFriend(req.user.id, u._id),
      isBlocked(req.user.id, u._id),
      isBlocked(u._id, req.user.id),
      db.collection('friend_requests').findOne(
        { sender_id: req.user!.id, receiver_id: u._id, status: 'pending' },
        { projection: { _id: 1 } },
      ),
      db.collection('friend_requests').findOne(
        { sender_id: u._id, receiver_id: req.user!.id, status: 'pending' },
        { projection: { _id: 1 } },
      ),
    ]);
    relationship = {
      isSelf: false,
      isFriend: friend,
      isBlocked: blocked,
      blockedBy,
      request: out ? 'outgoing' : inc ? 'incoming' : 'none',
    };
  } else if (req.user && req.user.id === u._id) {
    relationship = { isSelf: true, isFriend: false, isBlocked: false, blockedBy: false, request: 'none' };
  }

  const profile = { ...publicProfile({ ...u, id: u._id }), email: req.user && req.user.id === u._id ? u.email : null };

  res.json({
    profile,
    badges: badgeRows,
    trackProgress,
    relationship,
  });
});

const settingsSchema = z.object({
  username: z.string().regex(usernameRe, 'Username must be 3-20 characters: letters, numbers, or underscores.').optional(),
  avatar: z.string().max(8).optional(),
  avatarBg: z.string().max(20).optional(),
  bio: z.string().max(200).optional(),
  leaderboardVisible: z.boolean().optional(),
  emailOptIn: z.boolean().optional(),
});

router.patch('/settings', requireAuth, async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const data = parsed.data;
  if (data.username) {
    const taken = await db.collection('users').findOne(
      { username: data.username, _id: { $ne: req.user!.id } },
      { projection: { _id: 1 }, collation: CI },
    );
    if (taken) {
      res.status(409).json({ error: 'That username is already taken.' });
      return;
    }
  }
  const u = (await getUser(req.user!.id))!;
  const set: any = { updated_at: now() };
  if (data.username !== undefined) set.username = data.username;
  if (data.avatar !== undefined) set.avatar = data.avatar;
  if (data.avatarBg !== undefined) set.avatar_bg = data.avatarBg;
  if (data.bio !== undefined) set.bio = data.bio;
  if (data.leaderboardVisible !== undefined) set.leaderboard_visible = data.leaderboardVisible ? 1 : 0;
  if (data.emailOptIn !== undefined) set.email_opt_in = data.emailOptIn ? 1 : 0;
  await db.collection('users').updateOne({ _id: req.user!.id }, { $set: set });
  const updated = (await getUser(req.user!.id))!;
  res.json({ user: { ...publicProfile(updated), email: u.email, emailOptIn: updated.email_opt_in === 0 ? 0 : 1 } });
});

router.get('/settings/blocks', requireAuth, async (req, res) => {
  const rows = await db
    .collection('blocks')
    .find({ blocker_id: req.user!.id })
    .sort({ created_at: -1 })
    .toArray();
  const ids = rows.map((b) => b.blocked_id);
  let userMap = new Map<number, any>();
  if (ids.length > 0) {
    const users = await db.collection('users').find({ _id: { $in: ids } }, { projection: { username: 1, avatar: 1, avatar_bg: 1 } }).toArray();
    userMap = new Map(users.map((u) => [u._id, u]));
  }
  res.json({
    blocks: rows.map((b) => userMap.get(b.blocked_id)).filter(Boolean),
  });
});

router.post('/settings/blocks', requireAuth, async (req, res) => {
  const username = String(req.body?.username ?? '');
  const other: any = await db.collection('users').findOne({ username }, { projection: { _id: 1 }, collation: CI });
  if (!other || other._id === req.user!.id) {
    res.status(400).json({ error: 'No such user.' });
    return;
  }
  await db
    .collection('blocks')
    .updateOne(
      { blocker_id: req.user!.id, blocked_id: other._id },
      { $setOnInsert: { blocker_id: req.user!.id, blocked_id: other._id, created_at: now() } },
      { upsert: true },
    );
  res.json({ ok: true });
});

router.delete('/settings/blocks/:username', requireAuth, async (req, res) => {
  const other: any = await db.collection('users').findOne(
    { username: req.params.username },
    { projection: { _id: 1 }, collation: CI },
  );
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await db.collection('blocks').deleteOne({ blocker_id: req.user!.id, blocked_id: other._id });
  res.json({ ok: true });
});

export default router;
