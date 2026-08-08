import { readFileSync } from 'node:fs';
import { MongoClient } from 'mongodb';
const env = readFileSync('.env', 'utf8');
const m = env.match(/^MONGODB_URI=(.+)$/m);
const uri = m?.[1]?.trim();
if (!uri) { console.log('no uri'); process.exit(1); }
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
try {
  await client.connect();
  const db = client.db();
  const names = ['users','tracks','levels','user_levels','code_saves','badges','user_badges','xp_events','friends','friend_requests','blocks','rooms','messages','notifications','reports','counters'];
  for (const n of names) {
    try {
      const idx = await db.collection(n).indexes();
      console.log(`## ${n}`);
      for (const i of idx) console.log('  ', JSON.stringify(i));
    } catch (e) { console.log(`## ${n} ERR`, e.message); }
  }
} finally {
  await client.close();
}
