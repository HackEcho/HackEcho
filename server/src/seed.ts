import { db, nextId, now } from './db.js';
import { TRACKS, BADGES, ROOMS } from './levels.js';

export async function seed() {
  for (const track of TRACKS) {
    let trackId: number | undefined = (
      await db.collection('tracks').findOne({ key: track.key }, { projection: { _id: 1 } })
    )?._id;
    if (!trackId) {
      trackId = await nextId('tracks');
      await db.collection('tracks').insertOne({
        _id: trackId,
        key: track.key,
        title: track.title,
        language: track.language,
        description: track.description,
      });
    }
    for (const level of track.levels) {
      const existing: any = await db
        .collection('levels')
        .findOne({ track_id: trackId, slug: level.slug }, { projection: { _id: 1 } });
      const doc = {
        track_id: trackId,
        order_index: level.order,
        slug: level.slug,
        title: level.title,
        theme: level.theme,
        format: level.format,
        language: level.language,
        instructions: level.instructions,
        starter_code: level.starterCode,
        solution: level.solution,
        function_name: level.functionName ?? null,
        visible_tests: level.visibleTests,
        hidden_tests: level.hiddenTests,
        expected_output: level.expectedOutput ?? [],
        hints: level.hints,
        xp: level.xp,
        reward: level.reward,
        allowed_capabilities: [],
        enabled: 1,
      };
      if (existing) {
        await db.collection('levels').updateOne({ _id: existing._id }, { $set: doc });
      } else {
        await db.collection('levels').insertOne({ _id: await nextId('levels'), ...doc });
      }
    }
  }

  for (const badge of BADGES) {
    const existing = await db.collection('badges').findOne({ key: badge.key }, { projection: { _id: 1 } });
    if (!existing) {
      await db.collection('badges').insertOne({
        _id: await nextId('badges'),
        key: badge.key,
        title: badge.title,
        description: badge.description,
        icon: badge.icon,
      });
    }
  }

  for (const room of ROOMS) {
    const existing = await db.collection('rooms').findOne({ key: room.key }, { projection: { _id: 1 } });
    if (!existing) {
      await db.collection('rooms').insertOne({
        _id: await nextId('rooms'),
        key: room.key,
        title: room.title,
        description: room.description,
      });
    }
  }

  await applyOwnerRole();
}

export async function applyOwnerRole() {
  const ownerEmail = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  if (!ownerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) return;
  await db.collection('users').updateOne(
    { email: ownerEmail },
    { $set: { role: 'admin' } },
  );
}

export async function touch(id: number) {
  await db.collection('users').updateOne({ _id: id }, { $set: { updated_at: now() } });
}

export function ownerEmail(): string {
  return process.env.ADMIN_EMAIL ?? '';
}
