import { Router } from 'express';
import { db, now, tx, p } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware.js';
import { getUser, levelFromXp } from '../lib/users.js';
import { awardXp, bumpStreak, awardBadge, checkConditionalBadges } from '../lib/progress.js';

const router = Router();

interface LevelRow {
  id: number;
  track_id: number;
  order_index: number;
  slug: string;
  title: string;
  theme: string;
  format: string;
  language: string;
  instructions: string;
  starter_code: string;
  function_name: string | null;
  visible_tests: string;
  hidden_tests: string;
  expected_output: string;
  hints: string;
  xp: number;
  reward: string;
  enabled: number;
  track_key: string;
}

function levelRowToApi(row: LevelRow, state?: any) {
  return {
    id: row.id,
    slug: row.slug,
    track: row.track_key,
    order: row.order_index,
    title: row.title,
    theme: row.theme,
    format: row.format,
    language: row.language,
    instructions: row.instructions,
    starterCode: row.starter_code,
    functionName: row.function_name,
    visibleTests: p(row.visible_tests, []),
    hiddenTests: p(row.hidden_tests, []),
    expectedOutput: p(row.expected_output, []),
    hints: p(row.hints, []),
    xp: row.xp,
    reward: p(row.reward, {}),
    state: state ?? null,
  };
}

async function fetchLevel(slug: string): Promise<LevelRow | undefined> {
  const doc: any = await db.collection('levels').findOne({ slug });
  if (!doc) return undefined;
  const track: any = await db.collection('tracks').findOne({ _id: doc.track_id }, { projection: { key: 1 } });
  return { ...doc, id: doc._id, track_key: track?.key ?? '' } as LevelRow;
}

async function statesForUser(userId: number): Promise<Map<number, any>> {
  const rows = await db.collection('user_levels').find({ user_id: userId }).toArray();
  return new Map(rows.map((r) => [r.level_id, r]));
}

async function isUnlockedFor(level: LevelRow, states: Map<number, any>): Promise<boolean> {
  if (level.order_index === 1) return true;
  const prev: any = await db
    .collection('levels')
    .findOne({ track_id: level.track_id, order_index: level.order_index - 1 }, { projection: { _id: 1 } });
  if (!prev) return false;
  const st = states.get(prev._id);
  return !!st && (st.status === 'solved' || st.status === 'skipped');
}

router.get('/progress', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;
    const u = await getUser(userId);
    if (!u) {
      res.status(401).json({ error: 'Session expired.' });
      return;
    }

    const states = await statesForUser(userId);

    const tracks = await db.collection('tracks').find().sort({ _id: 1 }).toArray();
    const levels = await db.collection('levels').find().sort({ track_id: 1, order_index: 1 }).toArray();

    const ubRows = await db.collection('user_badges').find({ user_id: userId }).sort({ earned_at: -1 }).toArray();
    const badgeIds = ubRows.map((b) => b.badge_id);
    let badgeMap = new Map<number, any>();
    if (badgeIds.length > 0) {
      const badges = await db.collection('badges').find({ _id: { $in: badgeIds } }).toArray();
      badgeMap = new Map(badges.map((b) => [b._id, b]));
    }
    const badges = ubRows
      .map((b) => badgeMap.get(b.badge_id))
      .filter(Boolean)
      .map((b: any) => ({ key: b.key, title: b.title, description: b.description, icon: b.icon }));

    const trackById = new Map<number, any>(tracks.map((t: any) => [t._id, t]));
    const prevLevelId = new Map<string, number>();
    for (const l of levels as any[]) {
      prevLevelId.set(`${l.track_id}:${l.order_index}`, l._id);
    }

    const trackMap = new Map<string, any>();
    for (const t of tracks) {
      trackMap.set(t.key, {
        key: t.key,
        title: t.title,
        language: t.language,
        description: t.description,
        levels: [],
      });
    }

    for (const doc of levels) {
      const row: LevelRow = { ...doc, id: doc._id, track_key: '' } as LevelRow;
      row.track_key = trackById.get(row.track_id)?.key ?? '';
      const state = states.get(row.id);
      const prevId = prevLevelId.get(`${row.track_id}:${row.order_index - 1}`);
      const prevState = prevId === undefined ? undefined : states.get(prevId);
      const unlocked = row.order_index === 1 || (!!prevState && (prevState.status === 'solved' || prevState.status ==>
      const status = state?.status ?? (unlocked ? 'unlocked' : 'locked');
      trackMap.get(row.track_key)?.levels.push({
        id: row.id,
        slug: row.slug,
        order: row.order_index,
        title: row.title,
        theme: row.theme,
        format: row.format,
        language: row.language,
        xp: row.xp,
        status,
        unlocked,
        hintsUsed: state?.hints_used ?? 0,
        xpEarned: state?.xp_earned ?? 0,
        solvedAt: state?.solved_at ?? null,
      });
    }

    const solvedCount = levels.filter((l) => states.get(l._id)?.status === 'solved').length;
    const skippedCount = levels.filter((l) => states.get(l._id)?.status === 'skipped').length;

    res.json({
      user: {
        id: u.id,
        username: u.username,
        avatar: u.avatar,
        avatarBg: u.avatar_bg,
        xp: u.xp,
        level: levelFromXp(u.xp).level,
        streak: u.streak,
        bestStreak: u.best_streak,
        bio: u.bio,
      },
      tracks: [...trackMap.values()],
      badges,
      stats: {
        solved: solvedCount,
        skipped: skippedCount,
        total: levels.length,
        completedConcepts: badges.length,
      },
    });
  } catch (err: any) {
    console.error('[progress] failed to load progress', err);
    res.status(500).json({ error: 'Failed to load progress.' });
  }
});

router.get('/levels/:slug', optionalAuth, async (req, res) => {
  const row = await fetchLevel(req.params.slug);
  if (!row || !row.enabled) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  let state: any = null;
  let unlocked = true;
  let savedCode: string | null = null;

  if (req.user) {
    const states = await statesForUser(req.user.id);
    state = states.get(row.id) ?? null;
    unlocked = await isUnlockedFor(row, states);
    const save: any = await db.collection('code_saves').findOne({ user_id: req.user.id, level_id: row.id });
    savedCode = save?.code ?? null;
  } else {
    unlocked = row.order_index === 1;
  }

  if (!unlocked) {
    res.status(403).json({ error: 'Solve the previous level first.' });
    return;
  }

  res.json({ level: levelRowToApi(row, state), savedCode });
});

router.post('/levels/:slug/save', optionalAuth, async (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code : '';
  if (code.length > 20000) {
    res.status(400).json({ error: 'Code is too long.' });
    return;
  }
  const row = await fetchLevel(req.params.slug);
  if (!row) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  if (!req.user) {
    res.json({ ok: true, guest: true });
    return;
  }
  await db.collection('code_saves').updateOne(
    { user_id: req.user.id, level_id: row.id },
    { $set: { code, updated_at: now() } },
    { upsert: true },
  );
  res.json({ ok: true });
});

function computeXp(baseXp: number, hintsUsed: number): number {
  const mult = Math.max(0.25, 1 - 0.25 * Math.min(hintsUsed, 3));
  return Math.max(1, Math.round(baseXp * mult));
}

router.post('/levels/:slug/solve', optionalAuth, async (req, res) => {
  const row = await fetchLevel(req.params.slug);
  if (!row || !row.enabled) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }

  const hintsUsed = Math.max(0, Math.min(3, Number(req.body?.hintsUsed ?? 0) || 0));

  if (!req.user) {
    const guest = row.order_index === 1;
    if (!guest) {
      res.status(403).json({ error: 'Create an account to continue.' });
      return;
    }
    res.json({ ok: true, guest: true, reward: p(row.reward, {}) });
    return;
  }

  const userId = req.user.id;
  const states = await statesForUser(userId);
  if (!(await isUnlockedFor(row, states))) {
    res.status(403).json({ error: 'Solve the previous level first.' });
    return;
  }

  let xpEarned = 0;
  let alreadySolved = false;
  let newBadge: any = null;
  const existing = states.get(row.id);

  await tx(async () => {
    if (existing?.status === 'solved') {
      alreadySolved = true;
      xpEarned = 0;
      await db
        .collection('user_levels')
        .updateOne({ user_id: userId, level_id: row.id }, { $inc: { attempts: 1 }, $set: { updated_at: now() } });
      return;
    }
    xpEarned = computeXp(row.xp, hintsUsed);
    const solvedTs = now();
    await db.collection('user_levels').updateOne(
      { user_id: userId, level_id: row.id },
      {
        $set: { status: 'solved', hints_used: hintsUsed, xp_earned: xpEarned, solved_at: solvedTs, updated_at: solved>
        $inc: { attempts: 1 },
      },
      { upsert: true },
    );
    await awardXp(userId, xpEarned, 'level', row.id);
    await bumpStreak(userId);
  });

  const reward = p(row.reward, {}) as any;
  if (reward.badge) {
    if (await awardBadge(userId, reward.badge)) {
      const badge: any = await db.collection('badges').findOne({ key: reward.badge });
      newBadge = badge
      ? { key: badge.key, title: badge.title, description: badge.description, icon: badge.icon }
        : null;
    }
  }
  await checkConditionalBadges(userId);
  if (hintsUsed === 0 && !alreadySolved) await awardBadge(userId, 'perfect');

  const u = (await getUser(userId))!;
  const ubRows = await db.collection('user_badges').find({ user_id: userId }).sort({ earned_at: -1 }).limit(5).toArra>
  const badgeIds = ubRows.map((b) => b.badge_id);
  let badgeMap = new Map<number, any>();
  if (badgeIds.length > 0) {
    const badges = await db.collection('badges').find({ _id: { $in: badgeIds } }).toArray();
    badgeMap = new Map(badges.map((b) => [b._id, b]));
  }
  const recentBadges = ubRows
    .map((b) => badgeMap.get(b.badge_id))
    .filter(Boolean)
    .map((b: any) => ({ key: b.key, title: b.title, description: b.description, icon: b.icon }));

  res.json({
    ok: true,
    xpEarned,
    alreadySolved,
    reward,
    newBadge,
    streak: u.streak,
    level: levelFromXp(u.xp).level,
    totalXp: u.xp,
    recentBadges,
  });
});

router.post('/levels/:slug/skip', requireAuth, async (req, res) => {
  const row = await fetchLevel(req.params.slug);
  if (!row) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  const userId = req.user!.id;
  const states = await statesForUser(userId);
  if (!(await isUnlockedFor(row, states))) {
    res.status(403).json({ error: 'Solve the previous level first.' });
    return;
  }
  const existing = states.get(row.id);
  if (existing?.status === 'solved') {
    res.status(400).json({ error: 'This level is already solved.' });
    return;
  }
  await db.collection('user_levels').updateOne(
    { user_id: userId, level_id: row.id },
    { $set: { status: 'skipped', hints_used: 0, xp_earned: 0, updated_at: now() } },
    { upsert: true },
  );
  res.json({ ok: true });
});

export default router;
