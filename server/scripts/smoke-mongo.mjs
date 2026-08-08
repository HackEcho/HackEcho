import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('hackecho');

const child = spawn('npx', ['tsx', 'src/index.ts'], {
  env: { ...process.env, MONGODB_URI: uri, PORT: '3101' },
  stdio: 'pipe',
});

let out = '';
child.stdout.on('data', (d) => (out += d));
child.stderr.on('data', (d) => (out += d));

const BASE = 'http://localhost:3101';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitReady() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return true;
    } catch {}
    await sleep(500);
  }
  return false;
}

async function main() {
  const ready = await waitReady();
  if (!ready) {
    console.log('SERVER NOT READY');
    console.log(out);
    process.exit(1);
  }
  console.log('--- server ready ---');

  const report = (name, pass, extra = '') =>
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${extra ? ' :: ' + extra : ''}`);

  // health
  const health = await fetch(`${BASE}/api/health`);
  report('health', health.ok);

  // signup
  const signupRes = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'smokey', email: 'smoke@example.com', password: 'secret1' }),
  });
  const signup = await signupRes.json();
  const cookie = signupRes.headers.get('set-cookie')?.split(';')[0] ?? '';
  report('signup', signupRes.status === 200 && !!signup.user?.id, JSON.stringify(signup.user?.id));

  const headers = { cookie };

  // me
  const meRes = await fetch(`${BASE}/api/auth/me`, { headers });
  const me = await meRes.json();
  report('me', meRes.status === 200 && me.user?.username === 'smokey', me.user?.role);

  // progress (tracks seeded)
  const progRes = await fetch(`${BASE}/api/progress`, { headers });
  const prog = await progRes.json();
  report('progress', progRes.status === 200 && prog.tracks?.length > 0, `tracks=${prog.tracks?.length} levels=${prog.stats?.total}`);

  // fetch first level of first track
  const firstTrack = prog.tracks[0];
  const firstLevel = firstTrack?.levels?.find((l) => l.order === 1);
  report('first level present', !!firstLevel, firstLevel?.slug);

  // GET level detail
  const lvlRes = await fetch(`${BASE}/api/levels/${firstLevel.slug}`, { headers });
  const lvl = await lvlRes.json();
  report('level detail', lvlRes.status === 200 && lvl.level?.id === firstLevel.id, lvl.level?.title);

  // solve it
  const solveRes = await fetch(`${BASE}/api/levels/${firstLevel.slug}/solve`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ hintsUsed: 0 }),
  });
  const solve = await solveRes.json();
  report('solve', solveRes.status === 200 && solve.xpEarned > 0, `xp=${solve.xpEarned} streak=${solve.streak}`);

  // second level should now be unlocked
  const secondLevel = firstTrack?.levels?.find((l) => l.order === 2);
  const lvl2 = await fetch(`${BASE}/api/levels/${secondLevel.slug}`, { headers });
  report('second level unlocked', lvl2.status === 200, lvl2.status === 200 ? 'ok' : await lvl2.text());

  // leaderboard
  const lbRes = await fetch(`${BASE}/api/leaderboard?period=lifetime`, { headers });
  const lb = await lbRes.json();
  report('leaderboard', lbRes.status === 200 && lb.leaderboard?.some((e) => e.id === me.user.id), `rank=${lb.me?.rank}`);

  // user search
  const searchRes = await fetch(`${BASE}/api/users/search?q=smo`, { headers });
  const search = await searchRes.json();
  report('user search', searchRes.status === 200 && search.users?.length === 0, `found=${search.users?.length}`);

  // duplicate signup -> 409
  const dupRes = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'smokey', email: 'other@example.com', password: 'secret1' }),
  });
  report('duplicate username 409', dupRes.status === 409);

  // rooms
  const roomsRes = await fetch(`${BASE}/api/rooms`, { headers });
  const rooms = await roomsRes.json();
  report('rooms', roomsRes.status === 200 && rooms.rooms?.length > 0, `rooms=${rooms.rooms?.length}`);

  // settings patch
  const setRes = await fetch(`${BASE}/api/users/settings`, {
    method: 'PATCH',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ bio: 'hello from smoke' }),
  });
  const set = await setRes.json();
  report('settings patch', setRes.status === 200 && set.user?.bio === 'hello from smoke', set.user?.bio);

  // second user for social flow
  const signup2 = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'friendy', email: 'friend@example.com', password: 'secret1' }),
  });
  const cookie2 = signup2.headers.get('set-cookie')?.split(';')[0] ?? '';
  const h2 = { cookie: cookie2 };

  // friend request from smokey -> friendy
  const fr = await fetch(`${BASE}/api/friends/request`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'friendy' }),
  });
  report('friend request', fr.status === 200);

  // friendy sees incoming
  const friendsRes = await fetch(`${BASE}/api/friends`, { headers: h2 });
  const friends = await friendsRes.json();
  report('incoming request visible', friends.incoming?.some((r) => r.user.username === 'smokey'));

  // friendy accepts
  const accept = await fetch(`${BASE}/api/friends/accept`, {
    method: 'POST',
    headers: { ...h2, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'smokey' }),
  });
  report('friend accept', accept.status === 200);

  // smokey now sees friendy in friends list
  const friends2 = await (await fetch(`${BASE}/api/friends`, { headers })).json();
  report('friends list has friendy', friends2.friends?.some((f) => f.username === 'friendy'));

  // DM
  const dm = await fetch(`${BASE}/api/dm/friendy/messages`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ content: 'hi friendy' }),
  });
  report('dm send', dm.status === 200);
  const dmGet = await fetch(`${BASE}/api/dm/friendy/messages`, { headers });
  const dmRes = await dmGet.json();
  report('dm read', dmGet.status === 200 && dmRes.messages?.some((m) => m.content === 'hi friendy'));

  // notifications for friendy (badge awarded on accept + message)
  const notif = await (await fetch(`${BASE}/api/notifications`, { headers: h2 })).json();
  report('notifications exist', notif.notifications?.length > 0, `count=${notif.notifications?.length}`);

  // room message
  const roomMsg = await fetch(`${BASE}/api/rooms/${rooms.rooms[0].key}/messages`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ content: 'hello room' }),
  });
  report('room message', roomMsg.status === 200);

  // block flow
  const block = await fetch(`${BASE}/api/users/settings/blocks`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'friendy' }),
  });
  report('block user', block.status === 200);
  const blocks = await (await fetch(`${BASE}/api/users/settings/blocks`, { headers })).json();
  report('block list', blocks.blocks?.some((b) => b.username === 'friendy'));

  // profile view
  const profRes = await fetch(`${BASE}/api/users/friendy`, { headers });
  const prof = await profRes.json();
  report('profile view', profRes.status === 200 && prof.profile?.username === 'friendy' && prof.badges?.length >= 0, `badges=${prof.badges?.length}`);

  console.log('--- done ---');
  console.log(out.split('\n').filter(Boolean).slice(-6).join('\n'));
  child.kill();
  await mongod.stop();
  process.exit(0);
}

process.on('exit', () => {
  child.kill();
});

main().catch(async (e) => {
  console.error('SMOKE ERROR', e);
  console.log(out);
  child.kill();
  await mongod.stop();
  process.exit(1);
});
