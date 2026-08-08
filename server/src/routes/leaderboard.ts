import { Router } from 'express';
import { db, weekStartKey } from '../db.js';
import { requireAuth } from '../middleware.js';
import { getUser } from '../lib/users.js';

const router = Router();

async function friendIds(me: number): Promise<number[]> {
  const rows = await db.collection('friends').find({ user_id: me }, { projection: { friend_id: 1 } }).toArray();
  return [me, ...rows.map((r) => r.friend_id)];
}

router.get('/', requireAuth, async (req, res) => {
  const me = req.user!.id;
  const scope = req.query.scope === 'friends' ? 'friends' : 'global';
  const period = req.query.period === 'weekly' ? 'weekly' : 'lifetime';
  const limit = Math.min(100, Number(req.query.limit ?? 50) || 50);

  const weekStart = weekStartKey();

  let rows: any[] = [];
  const friendPool = scope === 'friends' ? await friendIds(me) : null;

  if (period === 'weekly') {
    const match: any = { leaderboard_visible: 1 };
    if (friendPool) match._id = { $in: friendPool };
    rows = await db
      .collection('users')
      .aggregate([
        { $match: match },
        {
          $lookup: {
            from: 'xp_events',
            let: { uid: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: { $and: [{ $eq: ['$user_id', '$$uid'] }, { $gte: ['$created_at', weekStart] }] },
                },
              },
              { $group: { _id: null, total: { $sum: '$amount' } } },
            ],
            as: 'ev',
          },
        },
        { $addFields: { points: { $ifNull: [{ $arrayElemAt: ['$ev.total', 0] }, 0] } } },
        { $sort: { points: -1, _id: 1 } },
        { $limit: limit },
        { $project: { username: 1, avatar: 1, avatar_bg: 1, role: 1, points: 1 } },
      ])
      .toArray();
  } else {
    const match: any = { leaderboard_visible: 1 };
    if (friendPool) match._id = { $in: friendPool };
    rows = await db
      .collection('users')
      .find(match)
      .sort({ total_xp_earned: -1, _id: 1 })
      .limit(limit)
      .project({ username: 1, avatar: 1, avatar_bg: 1, role: 1, total_xp_earned: 1 })
      .toArray();
    rows = rows.map((r) => ({ ...r, points: r.total_xp_earned }));
  }

  const leaderboard = rows.map((r, i) => ({
    rank: i + 1,
    id: r._id,
    username: r.username,
    avatar: r.avatar,
    avatarBg: r.avatar_bg,
    role: r.role,
    points: Number(r.points),
    isMe: r._id === me,
  }));

  let meRank: number | null = null;
  let mePoints = 0;
  const u = await getUser(me);
  if (u) {
    if (period === 'weekly') {
      const agg = await db
        .collection('xp_events')
        .aggregate([
          { $match: { user_id: me, created_at: { $gte: weekStart } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
        .toArray();
      mePoints = Number(agg[0]?.total ?? 0);
    } else {
      mePoints = u.total_xp_earned;
    }
    if (u.leaderboard_visible || scope === 'friends') {
      const pool = scope === 'friends' ? await friendIds(me) : null;
      if (period === 'weekly') {
        let userSet: Set<number>;
        if (pool) {
          userSet = new Set(pool);
        } else {
          const docs = await db.collection('users').find({ leaderboard_visible: 1 }).project({ _id: 1 }).toArray();
          userSet = new Set(docs.map((d) => d._id));
        }
        const countRow = await db
          .collection('xp_events')
          .aggregate([
            { $match: { created_at: { $gte: weekStart }, user_id: { $in: [...userSet] } } },
            { $group: { _id: '$user_id', total: { $sum: '$amount' } } },
            { $match: { total: { $gt: mePoints } } },
            { $count: 'c' },
          ])
          .toArray();
        meRank = Number(countRow[0]?.c ?? 0) + 1;
      } else {
        const match: any = { leaderboard_visible: 1, total_xp_earned: { $gt: mePoints } };
        if (pool) match._id = { $in: pool };
        const c = await db.collection('users').countDocuments(match);
        meRank = c + 1;
      }
    }
  }

  res.json({ leaderboard, me: { rank: meRank, points: mePoints } });
});

export default router;
