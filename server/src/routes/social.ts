import { Router } from 'express';
import { db, now, nextId, CI } from '../db.js';
import { requireAuth } from '../middleware.js';
import { getUser } from '../lib/users.js';
import { addFriendPair, hasDeclinedRequest, isBlocked, isFriend, notify } from '../lib/progress.js';
import { filterText } from '../lib/filter.js';

const router = Router();

async function summary(id: number) {
  const u = await getUser(id);
  if (!u) return null;
  return { id: u.id, username: u.username, avatar: u.avatar, avatarBg: u.avatar_bg, role: u.role };
}

router.get('/friends', requireAuth, async (req, res) => {
  const me = req.user!.id;
  const [friendRows, incomingRows, outgoingRows] = await Promise.all([
    db.collection('friends').find({ user_id: me }).sort({ created_at: -1 }).toArray(),
    db.collection('friend_requests').find({ receiver_id: me, status: 'pending' }).sort({ created_at: -1 }).toArray(),
    db.collection('friend_requests').find({ sender_id: me, status: 'pending' }).sort({ created_at: -1 }).toArray(),
  ]);

  const ids = new Set<number>([
    ...friendRows.map((r) => r.friend_id),
    ...incomingRows.map((r) => r.sender_id),
    ...outgoingRows.map((r) => r.receiver_id),
  ]);
  let userMap = new Map<number, any>();
  if (ids.size > 0) {
    const users = await db.collection('users').find({ _id: { $in: [...ids] } }).toArray();
    userMap = new Map(users.map((u) => [u._id, u]));
  }

  const friends = friendRows
    .map((f) => {
      const u = userMap.get(f.friend_id);
      if (!u) return null;
      return { id: u._id, username: u.username, avatar: u.avatar, avatarBg: u.avatar_bg, role: u.role, since: f.created_at };
    })
    .filter(Boolean);
  const incoming = incomingRows
    .map((f) => {
      const u = userMap.get(f.sender_id);
      if (!u) return null;
      return { id: f._id, since: f.created_at, user: { id: u._id, username: u.username, avatar: u.avatar, avatarBg: u.avatar_bg } };
    })
    .filter(Boolean);
  const outgoing = outgoingRows
    .map((f) => {
      const u = userMap.get(f.receiver_id);
      if (!u) return null;
      return { id: f._id, since: f.created_at, user: { id: u._id, username: u.username, avatar: u.avatar, avatarBg: u.avatar_bg } };
    })
    .filter(Boolean);

  res.json({ friends, incoming, outgoing });
});

router.post('/friends/request', requireAuth, async (req, res) => {
  const username = String(req.body?.username ?? '');
  const other: any = await db.collection('users').findOne({ username }, { projection: { _id: 1 }, collation: CI });
  if (!other || other._id === req.user!.id) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  if (await isFriend(req.user!.id, other._id)) {
    res.status(400).json({ error: 'You are already friends.' });
    return;
  }
  if (await hasDeclinedRequest(req.user!.id, other._id)) {
    res.status(400).json({ error: 'This user declined your request.' });
    return;
  }
  if (await isBlocked(other._id, req.user!.id)) {
    res.status(403).json({ error: 'This user cannot receive your request right now.' });
    return;
  }
  await db
    .collection('friend_requests')
    .updateOne(
      { sender_id: req.user!.id, receiver_id: other._id },
      { $setOnInsert: { sender_id: req.user!.id, receiver_id: other._id, status: 'pending', created_at: now() } },
      { upsert: true },
    );
  const me = await getUser(req.user!.id);
  await notify(other._id, 'friend_request', req.user!.id, { username: me?.username ?? '' });
  res.json({ ok: true });
});

router.post('/friends/accept', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: String(req.body?.username ?? '') }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await addFriendPair(req.user!.id, other._id);
  res.json({ ok: true });
});

router.post('/friends/decline', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: String(req.body?.username ?? '') }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await db
    .collection('friend_requests')
    .updateOne(
      { sender_id: other._id, receiver_id: req.user!.id },
      { $set: { status: 'declined', resolved_at: now() } },
    );
  await db
    .collection('messages')
    .updateMany({ receiver_id: req.user!.id, sender_id: other._id }, { $set: { is_request: 0 } });
  res.json({ ok: true });
});

router.post('/friends/remove', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: String(req.body?.username ?? '') }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await db.collection('friends').deleteMany({ user_id: req.user!.id, friend_id: other._id });
  await db.collection('friends').deleteMany({ user_id: other._id, friend_id: req.user!.id });
  res.json({ ok: true });
});

async function canViewDm(me: number, other: number): Promise<boolean> {
  if (await isFriend(me, other)) return true;
  const u = await getUser(me);
  if (u && u.role === 'admin') return true;
  const thread = await db
    .collection('messages')
    .findOne(
      { $or: [{ sender_id: me, receiver_id: other }, { sender_id: other, receiver_id: me }] },
      { projection: { _id: 1 } },
    );
  return !!thread;
}

router.get('/dms', requireAuth, async (req, res) => {
  const me = req.user!.id;
  const grouped = await db
    .collection('messages')
    .aggregate([
      { $match: { $or: [{ sender_id: me }, { receiver_id: me }] } },
      { $sort: { created_at: -1 } },
      {
        $group: {
          _id: { $cond: [{ $eq: ['$sender_id', me] }, '$receiver_id', '$sender_id'] },
          last: { $first: '$$ROOT' },
        },
      },
      { $sort: { 'last.created_at': -1 } },
    ])
    .toArray();

  const convos: any[] = [];
  for (const g of grouped) {
    const otherId = g._id;
    if (otherId === me) continue;
    const other = await getUser(otherId);
    if (!other) continue;
    const last = g.last;
    if (!last) continue;
    convos.push({
      user: { id: other.id, username: other.username, avatar: other.avatar, avatarBg: other.avatar_bg, role: other.role },
      last: {
        content: last.removed ? null : last.content,
        removed: !!last.removed,
        createdAt: last.created_at,
        fromMe: last.sender_id === me,
      },
      isFriend: await isFriend(me, otherId),
      hasPendingRequest: await hasDeclinedRequest(otherId, me),
    });
  }
  res.json({ conversations: convos });
});

router.get('/requests', requireAuth, async (req, res) => {
  const me = req.user!.id;
  const friendRows = await db.collection('friends').find({ user_id: me }, { projection: { friend_id: 1 } }).toArray();
  const friendIds = new Set(friendRows.map((f) => f.friend_id));
  const rows = await db
    .collection('messages')
    .find({ receiver_id: me, is_request: 1, removed: 0, sender_id: { $nin: [...friendIds] } })
    .sort({ created_at: -1 })
    .limit(50)
    .toArray();
  const requests: any[] = [];
  for (const m of rows) {
    const pending = await db.collection('friend_requests').findOne(
      { sender_id: m.sender_id, receiver_id: me, status: 'pending' },
      { projection: { _id: 1 } },
    );
    if (!pending) continue;
    const sender = await getUser(m.sender_id);
    if (!sender) continue;
    requests.push({
      id: m._id,
      content: m.content,
      createdAt: m.created_at,
      sender: { id: sender.id, username: sender.username, avatar: sender.avatar, avatarBg: sender.avatar_bg },
    });
  }
  res.json({ requests });
});

router.post('/requests/accept', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: String(req.body?.username ?? '') }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await addFriendPair(req.user!.id, other._id);
  await db.collection('messages').updateMany(
    { receiver_id: req.user!.id, sender_id: other._id },
    { $set: { is_request: 0 } },
  );
  res.json({ ok: true });
});

router.post('/requests/decline', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: String(req.body?.username ?? '') }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await db
    .collection('friend_requests')
    .updateOne({ sender_id: other._id, receiver_id: req.user!.id }, { $set: { status: 'declined', resolved_at: now() } });
  res.json({ ok: true });
});

router.get('/dm/:username/messages', requireAuth, async (req, res) => {
  const other: any = await db.collection('users').findOne({ username: req.params.username }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  if (!(await canViewDm(req.user!.id, other._id))) {
    res.status(403).json({ error: 'Not friends with this user.' });
    return;
  }
  const before = req.query.before ? String(req.query.before) : undefined;
  const me = req.user!.id;
  const query: any = {
    $or: [{ sender_id: me, receiver_id: other._id }, { sender_id: other._id, receiver_id: me }],
  };
  if (before) {
    query.$or = query.$or.map((c: any) => ({ ...c, created_at: { $lt: before } }));
  }
  const rows = await db.collection('messages').find(query).sort({ created_at: -1 }).limit(50).toArray();
  rows.reverse();
  res.json({
    messages: rows.map((m) => ({
      id: m._id,
      senderId: m.sender_id,
      content: m.removed ? null : m.content,
      removed: !!m.removed,
      isRequest: !!m.is_request,
      createdAt: m.created_at,
    })),
    other: await summary(other._id),
  });
});

router.post('/dm/:username/messages', requireAuth, async (req, res) => {
  const other: any = await db
    .collection('users')
    .findOne({ username: req.params.username }, { projection: { _id: 1 }, collation: CI });
  if (!other) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  const me = req.user!.id;
  const content = String(req.body?.content ?? '').trim().slice(0, 2000);
  if (!content) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }
  if (await isBlocked(me, other._id)) {
    res.status(403).json({ error: 'You blocked this user.' });
    return;
  }
  if (await isBlocked(other._id, me)) {
    res.status(403).json({ error: 'This user has blocked you.' });
    return;
  }
  const u = (await getUser(me))!;
  let isRequest = 0;
  if (!(await isFriend(me, other._id))) {
    if (u.role !== 'admin') {
      if (await hasDeclinedRequest(me, other._id)) {
        res.status(403).json({ error: 'This user declined your request. You cannot message them.' });
        return;
      }
      await db.collection('friend_requests').updateOne(
        { sender_id: me, receiver_id: other._id },
        { $setOnInsert: { sender_id: me, receiver_id: other._id, status: 'pending', created_at: now() } },
        { upsert: true },
      );
      isRequest = 1;
      await notify(other._id, 'message_request', me, { username: u.username });
    }
  }
  const safe = filterText(content);
  const msgId = await nextId('messages');
  const createdAt = now();
  await db.collection('messages').insertOne({
    _id: msgId,
    sender_id: me,
    receiver_id: other._id,
    room_id: null,
    is_request: isRequest,
    content: safe,
    removed: 0,
    created_at: createdAt,
  });
  res.json({
    ok: true,
    message: { id: msgId, senderId: me, content: safe, removed: false, isRequest, createdAt },
  });
});

router.get('/rooms', requireAuth, async (_req, res) => {
  const rooms = await db
    .collection('rooms')
    .find({}, { projection: { _id: 1, key: 1, title: 1, description: 1 } })
    .sort({ _id: 1 })
    .toArray();
  res.json({ rooms: rooms.map((r) => ({ id: r._id, key: r.key, title: r.title, description: r.description })) });
});

router.get('/rooms/:key/messages', requireAuth, async (req, res) => {
  const room: any = await db.collection('rooms').findOne({ key: req.params.key }, { projection: { _id: 1 } });
  if (!room) {
    res.status(404).json({ error: 'No such room.' });
    return;
  }
  const before = req.query.before ? String(req.query.before) : undefined;
  const query: any = { room_id: room._id };
  if (before) query.created_at = { $lt: before };
  const rows = await db.collection('messages').find(query).sort({ created_at: -1 }).limit(50).toArray();
  rows.reverse();
  const senderIds = [...new Set(rows.map((m) => m.sender_id))];
  let senderMap = new Map<number, any>();
  if (senderIds.length > 0) {
    const senders = await db
      .collection('users')
      .find({ _id: { $in: senderIds } }, { projection: { _id: 1, username: 1, avatar: 1, avatar_bg: 1 } })
      .toArray();
    senderMap = new Map(senders.map((s) => [s._id, s]));
  }
  res.json({
    room: { key: req.params.key },
    messages: rows.map((m) => {
      const s = senderMap.get(m.sender_id);
      return {
        id: m._id,
        senderId: m.sender_id,
        username: s?.username ?? null,
        avatar: s?.avatar ?? null,
        avatarBg: s?.avatar_bg ?? null,
        content: m.removed ? null : m.content,
        removed: !!m.removed,
        createdAt: m.created_at,
      };
    }),
  });
});

router.post('/rooms/:key/messages', requireAuth, async (req, res) => {
  const room: any = await db.collection('rooms').findOne({ key: req.params.key }, { projection: { _id: 1 } });
  if (!room) {
    res.status(404).json({ error: 'No such room.' });
    return;
  }
  const content = String(req.body?.content ?? '').trim().slice(0, 1000);
  if (!content) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }
  const safe = filterText(content);
  const msgId = await nextId('messages');
  const createdAt = now();
  await db.collection('messages').insertOne({
    _id: msgId,
    sender_id: req.user!.id,
    receiver_id: null,
    room_id: room._id,
    is_request: 0,
    content: safe,
    removed: 0,
    created_at: createdAt,
  });
  res.json({ ok: true, message: { id: msgId, senderId: req.user!.id, content: safe, removed: false, createdAt } });
});

router.post('/messages/:id/report', requireAuth, async (req, res) => {
  const msgId = Number(req.params.id);
  const msg: any = await db.collection('messages').findOne({ _id: msgId });
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  if (msg.sender_id === req.user!.id) {
    res.status(400).json({ error: 'You cannot report your own message.' });
    return;
  }
  const reason = String(req.body?.reason ?? '').trim().slice(0, 500);
  const reportId = await nextId('reports');
  await db.collection('reports').insertOne({
    _id: reportId,
    message_id: msgId,
    reporter_id: req.user!.id,
    reason,
    status: 'open',
    created_at: now(),
  });
  res.json({ ok: true });
});

router.get('/notifications', requireAuth, async (req, res) => {
  const rows = await db.collection('notifications').find({ user_id: req.user!.id }).sort({ created_at: -1 }).limit(50).toArray();
  const actorIds = [...new Set(rows.map((n) => n.actor_id).filter(Boolean))];
  let actorMap = new Map<number, any>();
  if (actorIds.length > 0) {
    const actors = await db
      .collection('users')
      .find({ _id: { $in: actorIds } }, { projection: { _id: 1, username: 1, avatar: 1 } })
      .toArray();
    actorMap = new Map(actors.map((a) => [a._id, a]));
  }
  res.json({
    notifications: rows.map((n) => {
      const actor = n.actor_id ? actorMap.get(n.actor_id) : undefined;
      return {
        id: n._id,
        kind: n.kind,
        payload: typeof n.payload === 'string' ? (() => { try { return JSON.parse(n.payload); } catch { return {}; } })() : n.payload ?? {},
        actorName: actor?.username ?? null,
        actorAvatar: actor?.avatar ?? null,
        read: !!n.read,
        createdAt: n.created_at,
      };
    }),
  });
});

router.post('/notifications/read', requireAuth, async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number) : [];
  if (ids.length === 0) {
    await db.collection('notifications').updateMany({ user_id: req.user!.id }, { $set: { read: 1 } });
  } else {
    await db
      .collection('notifications')
      .updateMany({ user_id: req.user!.id, _id: { $in: ids } }, { $set: { read: 1 } });
  }
  res.json({ ok: true });
});

export default router;
