import { TRACKS } from '../src/levels.js';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

function deepEq(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, i) => deepEq(v, b[i]));
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => deepEq(a[k], b[k]));
  }
  return false;
}

const fmt = (v) => (typeof v === 'string' ? v : JSON.stringify(v));

function runJs(level, tests) {
  const results = [];
  for (const t of tests) {
    const logs = [];
    const actions = [];
    const consoleLog = (v) => logs.push(fmt(v));
    const scene = new Proxy({}, {
      get: (_t, prop) => (...args) => {
        const a = { type: String(prop) };
        if (args.length) a.arg = args[0];
        actions.push(a);
      },
    });
    let code2 = level.solution;
    if (t.input !== undefined && code2.includes('___INPUT___')) {
      code2 = code2.split('___INPUT___').join(JSON.stringify(t.input));
    }
    try {
      if (level.format === 'function') {
        const fn = new Function(code2 + `; return ${level.functionName};`)();
        const args = Array.isArray(t.input) ? t.input : [];
        const actual = fn.apply(null, args);
        results.push({ name: t.name, pass: deepEq(actual, t.expected), actual, expected: t.expected });
      } else if (level.format === 'console') {
        new Function('console', 'scene', code2)({ log: consoleLog, info: consoleLog, warn: consoleLog, error: consoleLog }, scene);
        results.push({ name: t.name, pass: deepEq(logs, t.expected), actual: logs.slice(), expected: t.expected });
      } else {
        new Function('console', 'scene', code2)({ log: consoleLog }, scene);
        if (Array.isArray(t.expected)) {
          results.push({ name: t.name, pass: deepEq(actions, t.expected), actual: actions.slice(), expected: t.expected });
        } else {
          const forbidden = t.forbidden || [];
          results.push({ name: t.name, pass: !actions.some((a) => forbidden.includes(a.type)) });
        }
      }
    } catch (e) {
      results.push({ name: t.name, pass: false, error: String(e.message || e) });
    }
  }
  return results;
}

function runPy(level, tests) {
  const spec = JSON.stringify({ solution: level.solution, format: level.format, functionName: level.functionName, tests });
  const path = '/tmp/opencode/spec.json';
  writeFileSync(path, spec);
  const raw = execFileSync('python3', ['/tmp/opencode/py_harness.py', path]).toString();
  return JSON.parse(raw).results;
}

const failures = [];
let total = 0;
for (const track of TRACKS) {
  for (const level of track.levels) {
    const tests = [...(level.visibleTests || []), ...(level.hiddenTests || [])];
    const results = level.language === 'js' ? runJs(level, tests) : runPy(level, tests);
    for (const r of results) {
      total++;
      if (!r.pass) {
        failures.push({ track: track.key, level: level.slug, lang: level.language, test: r.name, error: r.error, actual: r.actual, expected: r.expected });
      }
    }
  }
}

console.log(`Total test executions: ${total}`);
console.log(`Failures: ${failures.length}`);
for (const f of failures) {
  console.log(`FAIL ${f.track}/${f.level} [${f.lang}] ${f.test}${f.error ? ' :: ' + f.error : ''}`);
  if (!f.error) console.log(`  actual:   ${JSON.stringify(f.actual)}`);
}
