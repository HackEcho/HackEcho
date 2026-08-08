import { connect, disconnect, db } from '../src/db.js';

// Legacy emoji keys (escaped) mapped to their new icon keys.
const BADGE_ICONS: Record<string, string> = {
  '\u{1F5E3}\u{FE0F}': 'echo',
  '\u{1F5E3}': 'echo',
  '\u{1F6E0}\u{FE0F}': 'patch',
  '\u{1F6E0}': 'patch',
  '\u{1F52E}': 'sigil',
  '\u{1F5DD}\u{FE0F}': 'key',
  '\u{1F5DD}': 'key',
  '\u{1F9CA}': 'coolant',
  '\u{2696}\u{FE0F}': 'scale',
  '\u{2696}': 'scale',
  '\u{1F4B0}': 'coins',
  '\u{1F30C}': 'galaxy',
  '\u{2712}\u{FE0F}': 'forge',
  '\u{2712}': 'forge',
  '\u{1F33E}': 'grain',
  '\u{1F3B5}': 'music',
  '\u{1F513}': 'unlock',
  '\u{1F9ED}': 'compass',
  '\u{1F9EA}': 'flask',
  '\u{1F501}': 'repeat',
  '\u{1F525}': 'flame',
  '\u{26A1}': 'zap',
  '\u{1F3AF}': 'target',
  '\u{1F3C6}': 'trophy',
  '\u{1F40D}': 'python',
  '\u{1F31F}': 'star',
  '\u{1F91D}': 'handshake',
  '\u{1F4AC}': 'chat',
};

const AVATAR_MAP: Record<string, string> = {
  '\u{1F98A}': 'bot',
  '\u{1F43C}': 'panda',
  '\u{1F984}': 'sparkles',
  '\u{1F438}': 'turtle',
  '\u{1F419}': 'snail',
  '\u{1F916}': 'ghost',
  '\u{1F47E}': 'rocket',
  '\u{1F42F}': 'star',
  '\u{1F981}': 'crown',
  '\u{1F430}': 'heart',
  '\u{1F428}': 'rabbit',
  '\u{1F437}': 'bug',
  '\u{1F47D}': 'bird',
  '\u{1F989}': 'dog',
  '\u{1F409}': 'cat',
  '\u{1F920}': 'fish',
};

function normalize(key: string): string | null {
  const trimmed = (key ?? '').trim();
  return BADGE_ICONS[trimmed] ?? null;
}

export async function run() {
  await connect();

  let nUsers = 0;
  for (const [emoji, key] of Object.entries(AVATAR_MAP)) {
    const r = await db.collection('users').updateMany({ avatar: emoji }, { $set: { avatar: key } });
    nUsers += r.modifiedCount;
  }

  let nBadges = 0;
  const badges = await db.collection('badges').find({}, { projection: { _id: 1, icon: 1 } }).toArray();
  for (const b of badges) {
    const next = normalize(b.icon);
    if (next) {
      await db.collection('badges').updateOne({ _id: b._id }, { $set: { icon: next } });
      nBadges++;
    }
  }

  let nLevels = 0;
  const levels = await db.collection('levels').find({}, { projection: { _id: 1, reward: 1 } }).toArray();
  for (const l of levels) {
    const icon = l.reward?.icon;
    const next = normalize(icon);
    if (next) {
      await db.collection('levels').updateOne({ _id: l._id }, { $set: { 'reward.icon': next } });
      nLevels++;
    }
  }

  console.log(`de-emoji migration complete: ${nUsers} users, ${nBadges} badges, ${nLevels} levels updated.`);
  await disconnect();
}

run().catch((e) => {
  console.error('Migration failed:', e);
  process.exit(1);
});
