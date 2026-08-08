import { Router } from 'express';
import { z } from 'zod';
import { db, now, j, p, nextId } from '../db.js';
import { requireAdmin } from '../middleware.js';
import { notify } from '../lib/progress.js';
import { aiEnabled, generateLevel } from '../lib/ai.js';
import { isMailEnabled, sendEmail, textToHtml } from '../lib/mailer.js';

const router = Router();

router.use(requireAdmin);

const levelSchema = z.object({
  slug: z.string().min(1).max(60),
  trackKey: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1).max(80),
  theme: z.string().default(''),
  format: z.enum(['console', 'function', 'visual']),
  instructions: z.string().min(1),
  starterCode: z.string().default(''),
  solution: z.string().default(''),
  functionName: z.string().nullable().optional(),
  visibleTests: z.any().default([]),
  hiddenTests: z.any().default([]),
  hints: z.any().default([]),
  xp: z.number().int().min(1).max(500).default(25),
  reward: z.any().default({}),
  allowedCapabilities: z.any().default([]),
  enabled: z.boolean().default(true),
});

router.get('/levels', async (_req, res) => {
  const [tracks, rows] = await Promise.all([
    db.collection('tracks').find().sort({ _id: 1 }).toArray(),
    db.collection('levels').find().sort({ track_id: 1, order_index: 1 }).toArray(),
  ]);
  const trackMap = new Map<number, any>(tracks.map((t) => [t._id, t]));
  res.json({
    tracks: tracks.map((t) => ({ id: t._id, key: t.key, title: t.title, language: t.language })),
    levels: rows.map((r) => {
      const t = trackMap.get(r.track_id);
      return {
        id: r._id,
        slug: r.slug,
        trackKey: t?.key ?? null,
        trackTitle: t?.title ?? null,
        order: r.order_index,
        title: r.title,
        theme: r.theme,
        format: r.format,
        language: r.language,
        instructions: r.instructions,
        starterCode: r.starter_code,
        solution: r.solution,
        functionName: r.function_name,
        visibleTests: p(r.visible_tests, []),
        hiddenTests: p(r.hidden_tests, []),
        hints: p(r.hints, []),
        xp: r.xp,
        reward: p(r.reward, {}),
        allowedCapabilities: p(r.allowed_capabilities, []),
        enabled: !!r.enabled,
      };
    }),
  });
});

router.post('/levels', async (req, res) => {
  const parsed = levelSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid level data.' });
    return;
  }
  const d = parsed.data;
  const track: any = await db.collection('tracks').findOne({ key: d.trackKey }, { projection: { _id: 1, language: 1 } });
  if (!track) {
    res.status(400).json({ error: 'Unknown track.' });
    return;
  }
  const dupSlug = await db.collection('levels').findOne({ slug: d.slug }, { projection: { _id: 1 } });
  if (dupSlug) {
    res.status(409).json({ error: 'That slug is already used.' });
    return;
  }
  const dupOrder = await db
    .collection('levels')
    .findOne({ track_id: track._id, order_index: d.order }, { projection: { _id: 1 } });
  if (dupOrder) {
    res.status(409).json({ error: 'That position is already used in the track.' });
    return;
  }
  const levelId = await nextId('levels');
  await db.collection('levels').insertOne({
    _id: levelId,
    track_id: track._id,
    order_index: d.order,
    slug: d.slug,
    title: d.title,
    theme: d.theme,
    format: d.format,
    language: track.language === 'js' ? 'js' : 'py',
    instructions: d.instructions,
    starter_code: d.starterCode,
    solution: d.solution,
    function_name: d.functionName ?? null,
    visible_tests: j(d.visibleTests),
    hidden_tests: j(d.hiddenTests),
    hints: j(d.hints),
    xp: d.xp,
    reward: j(d.reward),
    allowed_capabilities: j(d.allowedCapabilities),
    enabled: d.enabled ? 1 : 0,
  });
  res.json({ ok: true, id: levelId });
});

router.put('/levels/:id', async (req, res) => {
  const levelId = Number(req.params.id);
  const existing: any = await db.collection('levels').findOne({ _id: levelId });
  if (!existing) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  const parsed = levelSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid level data.' });
    return;
  }
  const d = parsed.data;
  const track: any = await db.collection('tracks').findOne({ key: d.trackKey }, { projection: { _id: 1, language: 1 } });
  if (!track) {
    res.status(400).json({ error: 'Unknown track.' });
    return;
  }
  await db.collection('levels').updateOne(
    { _id: levelId },
    {
      $set: {
        track_id: track._id,
        order_index: d.order,
        slug: d.slug,
        title: d.title,
        theme: d.theme,
        format: d.format,
        language: track.language === 'js' ? 'js' : 'py',
        instructions: d.instructions,
        starter_code: d.starterCode,
        solution: d.solution,
        function_name: d.functionName ?? null,
        visible_tests: j(d.visibleTests),
        hidden_tests: j(d.hiddenTests),
        hints: j(d.hints),
        xp: d.xp,
        reward: j(d.reward),
        allowed_capabilities: j(d.allowedCapabilities),
        enabled: d.enabled ? 1 : 0,
      },
    },
  );
  res.json({ ok: true });
});

router.post('/levels/:id/duplicate', async (req, res) => {
  const levelId = Number(req.params.id);
  const existing: any = await db.collection('levels').findOne({ _id: levelId });
  if (!existing) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  let slug = `${existing.slug}-copy`;
  let n = 2;
  while (await db.collection('levels').findOne({ slug }, { projection: { _id: 1 } })) {
    slug = `${existing.slug}-copy${n++}`;
  }
  const maxOrderDoc: any = await db
    .collection('levels')
    .find({ track_id: existing.track_id })
    .sort({ order_index: -1 })
    .limit(1)
    .project({ order_index: 1 })
    .next();
  const maxOrder = maxOrderDoc?.order_index ?? 0;
  const newId = await nextId('levels');
  await db.collection('levels').insertOne({
    _id: newId,
    track_id: existing.track_id,
    order_index: maxOrder + 1,
    slug,
    title: `${existing.title} (Copy)`,
    theme: existing.theme,
    format: existing.format,
    language: existing.language,
    instructions: existing.instructions,
    starter_code: existing.starter_code,
    solution: existing.solution,
    function_name: existing.function_name,
    visible_tests: existing.visible_tests,
    hidden_tests: existing.hidden_tests,
    hints: existing.hints,
    xp: existing.xp,
    reward: existing.reward,
    allowed_capabilities: existing.allowed_capabilities,
    enabled: existing.enabled,
  });
  res.json({ ok: true, id: newId });
});

router.delete('/levels/:id', async (req, res) => {
  const levelId = Number(req.params.id);
  const existing: any = await db.collection('levels').findOne({ _id: levelId }, { projection: { _id: 1 } });
  if (!existing) {
    res.status(404).json({ error: 'Level not found.' });
    return;
  }
  await db.collection('user_levels').deleteMany({ level_id: levelId });
  await db.collection('code_saves').deleteMany({ level_id: levelId });
  await db.collection('xp_events').updateMany({ level_id: levelId }, { $set: { level_id: null } });
  await db.collection('levels').deleteOne({ _id: levelId });
  res.json({ ok: true });
});

router.get('/reports', async (_req, res) => {
  const [openRows, resolvedRows] = await Promise.all([
    db.collection('reports').find({ status: 'open' }).sort({ created_at: -1 }).toArray(),
    db.collection('reports').find({ status: 'resolved' }).sort({ resolved_at: -1 }).limit(30).toArray(),
  ]);

  const build = async (rows: any[]) => {
    const msgIds = [...new Set(rows.map((r) => r.message_id))];
    const userIds = new Set<number>();
    for (const r of rows) {
      if (r.reporter_id) userIds.add(r.reporter_id);
    }
    const messages: any[] = msgIds.length > 0 ? await db.collection('messages').find({ _id: { $in: msgIds } }).toArray() : [];
    const msgMap = new Map(messages.map((m) => [m._id, m]));
    const allIds = new Set<number>();
    for (const m of messages) {
      if (m.sender_id) allIds.add(m.sender_id);
      if (m.receiver_id) allIds.add(m.receiver_id);
      if (m.room_id) allIds.add(m.room_id);
    }
    for (const r of rows) if (r.reporter_id) allIds.add(r.reporter_id);
    const users = await db.collection('users').find({ _id: { $in: [...allIds].filter((x) => x !== null) } }).toArray();
    const userMap = new Map(users.map((u) => [u._id, u]));
    const rooms = await db.collection('rooms').find({ _id: { $in: [...allIds].filter((x) => x !== null) } }).toArray();
    const roomMap = new Map(rooms.map((rm) => [rm._id, rm]));
    return rows.map((r) => {
      const m = msgMap.get(r.message_id);
      return {
        id: r._id,
        reportId: r._id,
        message_id: r.message_id,
        reporter_id: r.reporter_id,
        reason: r.reason,
        status: r.status,
        created_at: r.created_at,
        resolved_at: r.resolved_at ?? null,
        resolution: r.resolution ?? null,
        message_content: m ? (m.removed ? '' : m.content) : null,
        removed: m ? !!m.removed : false,
        message_created: m ? m.created_at : null,
        sender_id: m ? m.sender_id : null,
        receiver_id: m ? m.receiver_id : null,
        room_id: m ? m.room_id : null,
        sender_name: m && m.sender_id ? userMap.get(m.sender_id)?.username ?? null : null,
        receiver_name: m && m.receiver_id ? userMap.get(m.receiver_id)?.username ?? null : null,
        room_title: m && m.room_id ? roomMap.get(m.room_id)?.title ?? null : null,
        reporter_name: r.reporter_id ? userMap.get(r.reporter_id)?.username ?? null : null,
      };
    });
  };

  const [open, resolved] = await Promise.all([build(openRows), build(resolvedRows)]);
  res.json({ open, resolved });
});

router.post('/reports/:id/resolve', async (req, res) => {
  const reportId = Number(req.params.id);
  const resolution = String(req.body?.resolution ?? 'resolved').slice(0, 500);
  await db
    .collection('reports')
    .updateOne({ _id: reportId }, { $set: { status: 'resolved', resolved_at: now(), resolution } });
  res.json({ ok: true });
});

router.get('/users', async (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const query: any = {};
  if (q) {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ username: re }, { email: re }];
  }
  const rows = await db.collection('users').find(query).limit(50).sort({ _id: 1 }).toArray();
  res.json({
    users: rows.map((r) => ({
      id: r._id,
      username: r.username,
      email: r.email,
      role: r.role,
      xp: r.xp,
      total_xp_earned: r.total_xp_earned,
      streak: r.streak,
      suspended: r.suspended,
      suspended_until: r.suspended_until,
      suspension_reason: r.suspension_reason,
      created_at: r.created_at,
    })),
  });
});

router.post('/users/:id/role', async (req, res) => {
  const userId = Number(req.params.id);
  const role = req.body?.role === 'admin' ? 'admin' : 'user';
  if (userId === req.user!.id) {
    res.status(400).json({ error: 'You cannot change your own role.' });
    return;
  }
  const target: any = await db.collection('users').findOne({ _id: userId }, { projection: { _id: 1 } });
  if (!target) {
    res.status(404).json({ error: 'No such user.' });
    return;
  }
  await db.collection('users').updateOne({ _id: userId }, { $set: { role } });
  res.json({ ok: true });
});

router.post('/users/:id/warn', async (req, res) => {
  const userId = Number(req.params.id);
  const note = String(req.body?.note ?? 'Warning from moderation').slice(0, 500);
  await notify(userId, 'warning', req.user!.id, { note });
  res.json({ ok: true });
});

router.post('/users/:id/suspend', async (req, res) => {
  const userId = Number(req.params.id);
  const days = Math.max(0, Number(req.body?.days ?? 0) || 0);
  const permanent = !!req.body?.permanent;
  const reason = String(req.body?.reason ?? '').slice(0, 500);
  const until = permanent ? null : days > 0 ? new Date(Date.now() + days * 86400000).toISOString() : null;
  await db
    .collection('users')
    .updateOne({ _id: userId }, { $set: { suspended: 1, suspended_until: until, suspension_reason: reason } });
  await notify(userId, 'suspended', req.user!.id, { reason, until });
  res.json({ ok: true });
});

router.post('/users/:id/unsuspend', async (req, res) => {
  const userId = Number(req.params.id);
  await db
    .collection('users')
    .updateOne({ _id: userId }, { $set: { suspended: 0, suspended_until: null, suspension_reason: null } });
  await notify(userId, 'unsuspended', req.user!.id, {});
  res.json({ ok: true });
});

router.get('/users/:id/conversations', async (req, res) => {
  const userId = Number(req.params.id);
  const rows = await db
    .collection('messages')
    .find({ $or: [{ sender_id: userId }, { receiver_id: userId }] })
    .sort({ created_at: -1 })
    .limit(200)
    .toArray();
  const senderIds = [...new Set(rows.map((m) => m.sender_id))];
  const roomIds = [...new Set(rows.map((m) => m.room_id).filter(Boolean))];
  const [senders, rooms] = await Promise.all([
    db.collection('users').find({ _id: { $in: senderIds } }, { projection: { _id: 1, username: 1 } }).toArray(),
    db.collection('rooms').find({ _id: { $in: roomIds } }, { projection: { _id: 1, title: 1 } }).toArray(),
  ]);
  const senderMap = new Map(senders.map((s) => [s._id, s]));
  const roomMap = new Map(rooms.map((r) => [r._id, r]));
  res.json({
    messages: rows.map((m) => ({
      id: m._id,
      sender_id: m.sender_id,
      receiver_id: m.receiver_id,
      room_id: m.room_id,
      content: m.content,
      removed: m.removed,
      created_at: m.created_at,
      sender_name: m.sender_id ? senderMap.get(m.sender_id)?.username ?? null : null,
      room_title: m.room_id ? roomMap.get(m.room_id)?.title ?? null : null,
    })),
  });
});

router.delete('/messages/:id', async (req, res) => {
  const msgId = Number(req.params.id);
  const msg: any = await db.collection('messages').findOne({ _id: msgId }, { projection: { _id: 1 } });
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  await db.collection('messages').updateOne({ _id: msgId }, { $set: { removed: 1, content: '' } });
  res.json({ ok: true });
});

router.post('/conversations/remove', async (req, res) => {
  const a = Number(req.body?.userA ?? 0);
  const b = Number(req.body?.userB ?? 0);
  if (!a || !b) {
    res.status(400).json({ error: 'Provide two user ids.' });
    return;
  }
  await db
    .collection('messages')
    .updateMany(
      { $or: [{ sender_id: a, receiver_id: b }, { sender_id: b, receiver_id: a }], room_id: null },
      { $set: { removed: 1, content: '' } },
    );
  res.json({ ok: true });
});

/* ---------------- Newsletters ---------------- */

router.get('/newsletters', async (_req, res) => {
  const rows = await db.collection('newsletters').find().sort({ sent_at: -1 }).limit(50).toArray();
  res.json({
    configured: isMailEnabled(),
    newsletters: rows.map((n) => ({
      id: n._id,
      subject: n.subject,
      body: n.body,
      sentAt: n.sent_at,
      recipientCount: n.recipient_count,
      deliveredCount: n.delivered_count,
    })),
  });
});

router.post('/newsletters', async (req, res) => {
  const subject = String(req.body?.subject ?? '').trim().slice(0, 120);
  const body = String(req.body?.body ?? '').trim().slice(0, 20000);
  if (!subject || !body) {
    res.status(400).json({ error: 'Subject and body are required.' });
    return;
  }
  const recipients = await db
    .collection('users')
    .find({ email: { $type: 'string', $ne: '' }, email_opt_in: { $ne: 0 }, suspended: 0 })
    .toArray();
  const total = recipients.length;
  const mailOn = isMailEnabled();
  let delivered = 0;
  if (mailOn) {
    for (const u of recipients) {
      if (!u.email) continue;
      if (await sendEmail({ to: u.email, subject: `[HackEcho] ${subject}`, text: body, html: textToHtml(body) })) {
        delivered++;
      }
    }
  }
  const id = await nextId('newsletters');
  await db.collection('newsletters').insertOne({
    _id: id,
    subject,
    body,
    sent_at: now(),
    sender_id: req.user!.id,
    recipient_count: total,
    delivered_count: mailOn ? delivered : 0,
  });
  res.json({ ok: true, configured: mailOn, total, delivered });
});

/* ---------------- AI level generation ---------------- */

router.post('/ai/generate-level', async (req, res) => {
  const trackKey = String(req.body?.trackKey ?? '').trim();
  const format = ['console', 'function', 'visual'].includes(req.body?.format) ? req.body.format : 'console';
  const order = Math.max(1, Number(req.body?.order ?? 1) || 1);
  const prompt = String(req.body?.prompt ?? '').trim().slice(0, 2000);

  if (!trackKey) {
    res.status(400).json({ error: 'Pick a track.' });
    return;
  }
  if (!aiEnabled()) {
    res.status(400).json({ error: 'Google AI is not configured. Set GOOGLE_AI_API_KEY in server/.env.' });
    return;
  }

  const track: any = await db.collection('tracks').findOne({ key: trackKey });
  if (!track) {
    res.status(400).json({ error: 'Unknown track.' });
    return;
  }
  const levels = await db.collection('levels').find({ track_id: track._id }).sort({ order_index: 1 }).toArray();

  const ctx = {
    trackKey,
    title: track.title,
    language: track.language,
    format,
    order,
    prompt:
      prompt ||
      `Create a fun, original ${track.language} challenge of format "${format}" that fits this track's theme and difficulty.`,
    existingLevels: levels.map((l) => ({
      slug: l.slug,
      title: l.title,
      theme: l.theme,
      format: l.format,
      language: l.language,
      order: l.order_index,
      instructions: String(l.instructions ?? ''),
    })),
  };

  try {
    const generated = await generateLevel(ctx);
    if (!generated) {
      res.status(500).json({ error: 'AI generation failed. Check GOOGLE_AI_MODEL and the server logs.' });
      return;
    }
    const used = new Set(levels.map((l) => l.slug));
    if (used.has(generated.slug)) {
      let n = 2;
      while (used.has(`${generated.slug}-${n}`)) n++;
      generated.slug = `${generated.slug}-${n}`;
    }
    res.json({ level: generated });
  } catch (e: any) {
    console.error('[ai] generate failed:', e?.message);
    res.status(500).json({ error: 'AI generation failed. Check the server logs.' });
  }
});

export default router;
