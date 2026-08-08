import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('hackecho');

const child = spawn('npx', ['tsx', 'src/index.ts'], {
  env: { ...process.env, MONGODB_URI: uri, PORT: '3102' },
  stdio: 'pipe',
});

let out = '';
child.stdout.on('data', (d) => (out += d));
child.stderr.on('data', (d) => (out += d));

const BASE = 'http://localhost:3102';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitReady() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return true;
    } catch {}
    await sleep(500);
  }
  return false;
}

async function post(path, body, cookie = '') {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
  return { res, json: await res.json().catch(() => ({})) };
}

async function signup(username, email) {
  const r = await post('/api/auth/signup', { username, email, password: 'secret1' });
  return { status: r.res.status, cookie: r.res.headers.get('set-cookie')?.split(';')[0] ?? '' };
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

  const john = await signup('John', 'john@example.com');
  report('signup John', john.status === 200);

  const dup = await signup('john', 'john2@example.com');
  report('signup john (lowercase) blocked', dup.status === 409, `status=${dup.status}`);

  const dupMixed = await signup('JOHN', 'john3@example.com');
  report('signup JOHN (uppercase) blocked', dupMixed.status === 409, `status=${dupMixed.status}`);

  const jane = await signup('jane', 'jane@example.com');
  report('signup jane', jane.status === 200);
  const h2 = { cookie: jane.cookie };

  const profile = await fetch(`${BASE}/api/users/JOHN`);
  const prof = await profile.json();
  report('profile lookup JOHN finds John', profile.status === 200 && prof.profile?.username === 'John');

  const setTaken = await fetch(`${BASE}/api/users/settings`, {
    method: 'PATCH',
    headers: { ...h2, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'JoHn' }),
  });
  report('jane rename to JoHn blocked', setTaken.status === 409, `status=${setTaken.status}`);

  const setOwn = await fetch(`${BASE}/api/users/settings`, {
    method: 'PATCH',
    headers: { ...h2, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'Jane' }),
  });
  const setOwnJson = await setOwn.json();
  report('jane rename to Jane ok', setOwn.status === 200 && setOwnJson.user?.username === 'Jane');

  const fr = await post('/api/friends/request', { username: 'john' }, jane.cookie);
  report('jane friend request to john (lowercase) finds John', fr.res.status === 200, `status=${fr.res.status}`);

  const accept = await post('/api/friends/accept', { username: 'JANE' }, john.cookie);
  report('john accepts JANE (uppercase)', accept.res.status === 200, `status=${accept.res.status}`);

  const dm = await post('/api/dm/JOHN/messages', { content: 'hi john' }, jane.cookie);
  report('DM to JOHN', dm.res.status === 200, `status=${dm.res.status}`);

  const block = await post('/api/users/settings/blocks', { username: 'JOHN' }, jane.cookie);
  report('block JOHN finds John', block.res.status === 200, `status=${block.res.status}`);

  console.log('--- done ---');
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
