import { db, now, todayKey, nextId, row, tx } from '../db.js';
import { getUser, UserRow } from './users.js';
import { isMailEnabled, sendEmail, textToHtml } from './mailer.js';

export async function awardXp(userId: number, amount: number, reason: string, levelId: number | null = null) {
  await db.collection('xp_events').insertOne({
    _id: await nextId('xp_events'),
    user_id: userId,
    amount,
    reason,
    level_id: levelId,
    created_at: now(),
  });
  await db
    .collection('users')
    .updateOne({ _id: userId }, { $inc: { xp: amount, total_xp_earned: amount } });
}

export async function bumpStreak(userId: number): Promise<number> {
  const u = await getUser(userId);
  if (!u) return 0;
  const today = todayKey();
  if (u.last_activity === today) return u.streak;
  let streak = 1;
  if (u.last_activity) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);
    if (u.last_activity === yesterdayKey) streak = u.streak + 1;
  }
  await db.collection('users').updateOne(
    { _id: userId },
    { $set: { streak, last_activity: today }, $max: { best_streak: streak } },
  );
  return streak;
}

export async function awardBadge(userId: number, badgeKey: string): Promise<boolean> {
  const badge = row<{ id: number } | undefined>(
    await db.collection('badges').findOne({ key: badgeKey }, { projection: { _id: 1 } }),
  );
  if (!badge) return false;
  const existing = await db.collection('user_badges').findOne({ user_id: userId, badge_id: badge.id });
  if (existing) return false;
  await db.collection('user_badges').insertOne({
    _id: `${userId}:${badge.id}`,
    user_id: userId,
    badge_id: badge.id,
    earned_at: now(),
  });
  await notify(userId, 'badge', null, { badgeKey });
  return true;
}

export async function notify(userId: number, kind: string, actorId: number | null, payload: Record<string, unknown> = {}) {
  await db.collection('notifications').insertOne({
    _id: await nextId('notifications'),
    user_id: userId,
    kind,
    actor_id: actorId,
    payload,
    read: 0,
    created_at: now(),
  });
  emailForNotification(userId, kind, payload).catch(() => {});
}

const EMAIL_KINDS = new Set([
  'friend_request',
  'friend_accepted',
  'message_request',
  'warning',
  'suspended',
  'unsuspended',
]);

async function emailForNotification(userId: number, kind: string, payload: Record<string, unknown>) {
  if (!EMAIL_KINDS.has(kind) || !isMailEnabled()) return;
  const u = await getUser(userId);
  if (!u || !u.email || u.email_opt_in === 0) return;

  const actor = typeof payload.username === 'string' && payload.username ? `@${payload.username}` : 'Someone';
  let subject = 'HackEcho update';
  let text = '';
  switch (kind) {
    case 'friend_request':
      subject = `${actor} sent you a friend request`;
      text = `Hey ${u.username},\n\n${actor} sent you a friend request on HackEcho. Log in to accept or decline it.`;
      break;
    case 'friend_accepted':
      subject = `${actor} accepted your friend request`;
      text = `Hey ${u.username},\n\n${actor} accepted your friend request on HackEcho. Say hi!`;
      break;
    case 'message_request':
      subject = `${actor} messaged you on HackEcho`;
      text = `Hey ${u.username},\n\n${actor} sent you a message on HackEcho. Log in to reply.`;
      break;
    case 'warning':
      subject = 'A note from the HackEcho mods';
      text = `Hey ${u.username},\n\n${String(payload.note ?? 'Please keep things friendly.')}`;
      break;
    case 'suspended':
      subject = 'Your HackEcho account was suspended';
      text = `Hey ${u.username},\n\nYour account was suspended${payload.reason ? `: ${String(payload.reason)}` : ' for violating the rules'}.`;
      break;
    case 'unsuspended':
      subject = 'Your HackEcho account is back';
      text = `Hey ${u.username},\n\nYour account was unsuspended. Welcome back!`;
      break;
  }
  await sendEmail({ to: u.email, subject, text, html: textToHtml(text) });
}

export async function solvedLevelSlugs(userId: number): Promise<Set<string>> {
  const rows = await db
    .collection('user_levels')
    .find({ user_id: userId, status: 'solved' }, { projection: { level_id: 1 } })
    .toArray();
  const levelIds = rows.map((r) => r.level_id);
  if (levelIds.length === 0) return new Set();
  const levels = await db
    .collection('levels')
    .find({ _id: { $in: levelIds } }, { projection: { slug: 1 } })
    .toArray();
  return new Set(levels.map((l) => l.slug));
}

export async function checkConditionalBadges(userId: number) {
  const solved = await solvedLevelSlugs(userId);

  const first = solved.has('js-first-echo') || solved.has('py-first-echo');
  if (first) await awardBadge(userId, 'first_echo');
  if (solved.has('js-glitch-variable') && solved.has('py-glitch-variable')) await awardBadge(userId, 'var_wizard');
  if (solved.has('js-coin-counter') && solved.has('py-coin-counter')) await awardBadge(userId, 'loop_master');
  if (solved.has('js-crack-vault') || solved.has('py-crack-vault')) await awardBadge(userId, 'pathfinder');
  if (solved.has('js-final-lock')) await awardBadge(userId, 'js_graduate');
  if (solved.has('py-final-lock')) await awardBadge(userId, 'py_graduate');
  if (solved.has('js-first-echo') && solved.has('py-first-echo')) await awardBadge(userId, 'dual_track');

  const u = await getUser(userId);
  if (u && u.streak >= 3) await awardBadge(userId, 'streak_3');
  if (u && u.streak >= 7) await awardBadge(userId, 'streak_7');
}

export async function isFriend(a: number, b: number): Promise<boolean> {
  return !!(await db.collection('friends').findOne({ user_id: a, friend_id: b }, { projection: { _id: 1 } }));
}

export async function isBlocked(by: number, of: number): Promise<boolean> {
  return !!(await db.collection('blocks').findOne({ blocker_id: by, blocked_id: of }, { projection: { _id: 1 } }));
}

export async function addFriendPair(a: number, b: number) {
  await tx(async () => {
    await db
      .collection('friends')
      .updateOne({ user_id: a, friend_id: b }, { $setOnInsert: { user_id: a, friend_id: b, created_at: now() } }, { upsert: true });
    await db
      .collection('friends')
      .updateOne({ user_id: b, friend_id: a }, { $setOnInsert: { user_id: b, friend_id: a, created_at: now() } }, { upsert: true });
    await db.collection('friend_requests').updateOne(
      { sender_id: b, receiver_id: a },
      { $set: { status: 'accepted', resolved_at: now() } },
    );
    await db.collection('friend_requests').updateOne(
      { sender_id: a, receiver_id: b },
      { $set: { status: 'accepted', resolved_at: now() } },
    );
  });
  await awardBadge(a, 'friend_first');
  await awardBadge(b, 'friend_first');
  const ua = await getUser(a);
  await notify(b, 'friend_accepted', a, { username: ua?.username ?? '' });
}

export async function hasDeclinedRequest(from: number, to: number): Promise<boolean> {
  return !!(
    await db.collection('friend_requests').findOne(
      { sender_id: from, receiver_id: to, status: 'declined' },
      { projection: { _id: 1 } },
    )
  );
}
