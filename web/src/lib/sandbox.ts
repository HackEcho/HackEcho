import type { LevelTest, RunOutcome, RunFormat, TestResult } from '../types';

const RUN_TIMEOUT_MS = 2500;

function deepEq(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, i) => deepEq(v, b[i]));
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a as object);
    const kb = Object.keys(b as object);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => deepEq((a as any)[k], (b as any)[k]));
  }
  return false;
}

function stringify(v: unknown): string {
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

const JS_HARNESS = `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'">
</head><body><script>
(function(){
  var logs = [];
  var actions = [];
  function fmt(v){
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    try { return JSON.stringify(v); } catch { return String(v); }
  }
  function stringify(v){
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'string') return JSON.stringify(v);
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    try { return JSON.stringify(v); } catch { return String(v); }
  }
  function deepEq(a, b){
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (a === null || b === null) return a === b;
    if (Array.isArray(a) || Array.isArray(b)){
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      return a.every(function(v,i){ return deepEq(v, b[i]); });
    }
    if (typeof a === 'object' && typeof b === 'object'){
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every(function(k){ return deepEq(a[k], b[k]); });
    }
    return false;
  }
  window.console.log = function(){ for (var i=0;i<arguments.length;i++){ logs.push(fmt(arguments[i])); } };
  window.console.info = window.console.log;
  window.console.warn = window.console.log;
  window.console.error = window.console.log;
  var scene = new Proxy({}, {
    get: function(_t, prop){
      if (prop === 'state') return {};
      return function(){ var args = Array.prototype.slice.call(arguments);
        var a = { type: String(prop) };
        if (args.length) a.arg = args[0];
        actions.push(a); };
    }
  });
  window.scene = scene;

  function runOnce(code, input){
    logs.length = 0;
    actions.length = 0;
    var code2 = code;
    if (typeof input !== 'undefined' && code2.indexOf('___INPUT___') !== -1){
      code2 = code2.split('___INPUT___').join(JSON.stringify(input));
    }
    (0, eval)(code2);
    return code2;
  }

  window.addEventListener('message', function(e){
    var msg = e.data;
    if (!msg || msg.__he !== true || msg.type !== 'run') return;
    var payload = msg.payload;
    var id = payload.id;
    try {
      if (payload.format === 'function') {
        runOnce(payload.code, undefined);
        var fn = window[payload.functionName];
        if (typeof fn !== 'function') {
          post({ id: id, ok: false, output: logs.slice(), error: { message: 'Could not find function named "' + payload.functionName + '".' } });
          return;
        }
        var results = payload.tests.map(function(t){
          try {
            var args = Array.isArray(t.input) ? t.input : [];
            var actual = fn.apply(null, args);
            return { name: t.name, pass: deepEq(actual, t.expected), actual: stringify(actual), expected: stringify(t.expected) };
          } catch (err) {
            return { name: t.name, pass: false, actual: 'ERROR', expected: stringify(t.expected), error: String(err && err.message || err) };
          }
        });
        post({ id: id, ok: true, output: logs.slice(), results: results });
      } else if (payload.format === 'console') {
        var results = payload.tests.map(function(t){
          try {
            runOnce(payload.code, t.input);
            var pass = deepEq(logs, t.expected);
            return { name: t.name, pass: pass, actual: logs.slice(), expected: t.expected };
          } catch (err) {
            return { name: t.name, pass: false, actual: logs.slice(), expected: t.expected, error: String(err && err.message || err) };
          }
        });
        post({ id: id, ok: true, output: logs.slice(), results: results });
      } else {
        runOnce(payload.code, undefined);
        var results = payload.tests.map(function(t){
          if (Array.isArray(t.expected)) {
            return { name: t.name, pass: deepEq(actions, t.expected), actual: actions.slice(), expected: t.expected };
          }
          var forbidden = t.forbidden || [];
          var bad = actions.filter(function(a){ return forbidden.indexOf(a.type) !== -1; });
          return { name: t.name, pass: bad.length === 0, actual: actions.map(function(a){ return a.type; }), expected: 'no ' + forbidden.join(', ') };
        });
        post({ id: id, ok: true, output: logs.slice(), results: results, actions: actions.slice() });
      }
    } catch (err) {
      post({ id: id, ok: false, output: logs.slice(), error: { message: String(err && err.message || err) } });
    }
  });
  function post(m){ m.__he = true; if (!m.type) m.type = 'result'; window.parent.postMessage(m, '*'); }
  post({ type: 'ready' });
})();
<\/script></body></html>`;

let jsIframe: HTMLIFrameElement | null = null;
let jsLoaded = false;
const pending = new Map<number, (r: RunOutcome) => void>();

function onIframeMessage(e: MessageEvent) {
  const msg = e.data as any;
  if (!msg || msg.__he !== true) return;
  if (msg.type === 'ready') {
    jsLoaded = true;
    return;
  }
  if (msg.type === 'result') {
    const resolve = pending.get(msg.id);
    if (!resolve) return;
    pending.delete(msg.id);
    const outcome: RunOutcome = {
      ok: msg.ok,
      output: msg.output ?? [],
      results: msg.results ?? [],
      error: msg.error,
      actions: msg.actions,
    };
    resolve(outcome);
  }
}

window.addEventListener('message', onIframeMessage);

function ensureJsIframe(): Promise<void> {
  return new Promise((resolve) => {
    if (jsIframe && jsLoaded && jsIframe.contentWindow) {
      resolve();
      return;
    }
    jsIframe = document.createElement('iframe');
    jsIframe.setAttribute('sandbox', 'allow-scripts');
    jsIframe.style.cssText = 'display:none;width:0;height:0;border:0;';
    jsIframe.srcdoc = JS_HARNESS;
    jsLoaded = false;
    document.body.appendChild(jsIframe);
    const check = () => {
      if (jsLoaded) resolve();
      else setTimeout(check, 20);
    };
    check();
  });
}

function teardownJsIframe() {
  if (jsIframe) {
    jsIframe.remove();
    jsIframe = null;
    jsLoaded = false;
  }
}

interface RunPayload {
  id: number;
  format: RunFormat;
  code: string;
  functionName: string | null;
  tests: LevelTest[];
}

function runJs(payload: RunPayload): Promise<RunOutcome> {
  return new Promise((resolve) => {
    const id = payload.id;
    const timer = setTimeout(() => {
      pending.delete(id);
      teardownJsIframe();
      resolve({ ok: false, output: [], results: [], timeout: true, error: { message: 'Your code ran too long and was stopped.' } });
    }, RUN_TIMEOUT_MS);
    pending.set(id, (outcome) => {
      clearTimeout(timer);
      resolve(outcome);
    });
    ensureJsIframe()
      .then(() => {
        jsIframe!.contentWindow!.postMessage({ __he: true, type: 'run', payload }, '*');
      })
      .catch(() => {
        clearTimeout(timer);
        pending.delete(id);
        resolve({ ok: false, output: [], results: [], error: { message: 'Could not start the sandbox.' } });
      });
  });
}

/* ---------------- Python (Pyodide worker) ---------------- */

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

function pyWorkerScript(): string {
  return `
const CDN = ${JSON.stringify(PYODIDE_CDN)};
let py = null;
let actions = [];
const sceneJs = {
  move: (s) => { actions.push({ type: 'move', arg: s }); },
  jump: () => { actions.push({ type: 'jump' }); },
  unlock: () => { actions.push({ type: 'unlock' }); },
  setPin: (c) => { actions.push({ type: 'setPin', arg: c }); },
  spin: () => { actions.push({ type: 'spin' }); },
};
function pyLit(v){
  if (v === null || v === undefined) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return "'" + v.replace(/\\\\/g, '\\\\\\\\').replace(/'/g, "\\\\'").replace(/\\n/g, '\\\\n') + "'";
  if (Array.isArray(v)) return '[' + v.map(pyLit).join(', ') + ']';
  if (typeof v === 'object') return '{' + Object.entries(v).map(([k, val]) => pyLit(k) + ': ' + pyLit(val)).join(', ') + '}';
  return 'None';
}
function deepEq(a, b){
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) || Array.isArray(b)){
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every(function(v,i){ return deepEq(v, b[i]); });
  }
  if (typeof a === 'object' && typeof b === 'object'){
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(function(k){ return deepEq(a[k], b[k]); });
  }
  return false;
}
function stringify(v){
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try { return JSON.stringify(v); } catch { return String(v); }
}
async function init(){
  try {
    importScripts(CDN + 'pyodide.js');
  } catch (e) {
    postMessage({ type: 'fatal', message: 'Could not load the Python engine (no network?).' });
    throw e;
  }
  py = await loadPyodide({ indexURL: CDN });
  postMessage({ type: 'ready' });
}
function resetStdout(){
  py.runPython('import sys, io\\nsys.stdout = io.StringIO()\\nsys.stderr = io.StringIO()');
}
function readOutput(){
  return String(py.runPython('sys.stdout.getvalue()'));
}
function runUser(code, input){
  let code2 = code;
  if (typeof input !== 'undefined' && code2.indexOf('___INPUT___') !== -1){
    code2 = code2.split('___INPUT___').join(pyLit(input));
  }
  py.runPython(code2);
}
self.onmessage = async function(e){
  const msg = e.data;
  if (msg.type === 'init') { init(); return; }
  if (msg.type !== 'run') return;
  const { id, format, code, functionName, tests } = msg;
  if (!py) { postMessage({ type: 'result', id, ok: false, error: { message: 'Python engine is not ready yet.' } }); return; }
  try {
    actions.length = 0;
    py.globals.set('_sceneJs', sceneJs);
    resetStdout();
    if (format === 'visual') {
      py.runPython(\`class _HEScene:
    def move(self, steps): return _sceneJs.move(steps)
    def jump(self): return _sceneJs.jump()
    def unlock(self): return _sceneJs.unlock()
    def set_pin(self, code): return _sceneJs.setPin(code)
    def spin(self): return _sceneJs.spin()
scene = _HEScene()\`);
    }
    if (format === 'function') {
      runUser(code, undefined);
      const fn = py.globals.get(functionName);
      if (!fn) {
        postMessage({ type: 'result', id, ok: false, error: { message: 'Could not find function named "' + functionName + '".' } });
        return;
      }
      const results = [];
      for (const t of tests) {
        try {
          const args = Array.isArray(t.input) ? t.input : [];
          const expr = functionName + '(' + args.map(pyLit).join(', ') + ')';
          const actual = py.runPython(expr);
          results.push({ name: t.name, pass: deepEq(actual, t.expected), actual: stringify(actual), expected: stringify(t.expected) });
        } catch (err) {
          results.push({ name: t.name, pass: false, actual: 'ERROR', expected: stringify(t.expected), error: String(err && err.message || err) });
        }
      }
      postMessage({ type: 'result', id, ok: true, output: readOutput().split('\\n').filter(function(l){ return l.length; }), results });
    } else if (format === 'console') {
      const results = [];
      for (const t of tests) {
        try {
          resetStdout();
          runUser(code, t.input);
          const lines = readOutput().split('\\n').filter(function(l){ return l.trim().length; });
          results.push({ name: t.name, pass: deepEq(lines, t.expected), actual: lines, expected: t.expected });
        } catch (err) {
          results.push({ name: t.name, pass: false, actual: readOutput().split('\\n').filter(function(l){ return l.length; }), expected: t.expected, error: String(err && err.message || err) });
        }
      }
      postMessage({ type: 'result', id, ok: true, output: readOutput().split('\\n').filter(function(l){ return l.length; }), results });
    } else {
      runUser(code, undefined);
      const results = [];
      for (const t of tests) {
        if (Array.isArray(t.expected)) {
          results.push({ name: t.name, pass: deepEq(actions, t.expected), actual: actions.slice(), expected: t.expected });
        } else {
          const forbidden = t.forbidden || [];
          const bad = actions.filter((a) => forbidden.indexOf(a.type) !== -1);
          results.push({ name: t.name, pass: bad.length === 0, actual: actions.map((a) => a.type), expected: 'no ' + forbidden.join(', ') });
        }
      }
      postMessage({ type: 'result', id, ok: true, output: [], results, actions: actions.slice() });
    }
  } catch (err) {
    postMessage({ type: 'result', id, ok: false, error: { message: String(err && err.message || err) } });
  }
};
`;
}

let pyWorker: Worker | null = null;
let pyReady: Promise<void> | null = null;
const pyPending = new Map<number, (r: RunOutcome) => void>();

function ensurePyWorker(): Promise<void> {
  if (pyWorker && pyReady) return pyReady;
  pyWorker = null;
  pyReady = null;
  return spawnPyWorker();
}

function spawnPyWorker(): Promise<void> {
  const blob = new Blob([pyWorkerScript()], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  pyWorker = worker;

  pyReady = new Promise<void>((resolve, reject) => {
    let settled = false;
    worker.onmessage = (e: MessageEvent) => {
      const msg = e.data as any;
      if (msg?.type === 'ready') {
        if (!settled) { settled = true; resolve(); }
      } else if (msg?.type === 'fatal') {
        if (!settled) { settled = true; reject(new Error(msg.message)); }
        const results = [...pyPending.values()];
        pyPending.clear();
        for (const r of results) r({ ok: false, output: [], results: [], error: { message: msg.message } });
      } else if (msg?.type === 'result') {
        const resolve = pyPending.get(msg.id);
        if (!resolve) return;
        pyPending.delete(msg.id);
        resolve({
          ok: msg.ok,
          output: msg.output ?? [],
          results: msg.results ?? [],
          error: msg.error,
          actions: msg.actions,
        });
      }
    };
    worker.onerror = (e) => {
      if (!settled) { settled = true; reject(new Error(e.message)); }
    };
    worker.postMessage({ type: 'init' });
  });

  pyReady.catch(() => {
    pyWorker = null;
    pyReady = null;
  });
  return pyReady;
}

function teardownPyWorker() {
  if (pyWorker) {
    pyWorker.terminate();
    pyWorker = null;
    pyReady = null;
  }
}

function runPy(payload: RunPayload): Promise<RunOutcome> {
  return new Promise((resolve) => {
    const id = payload.id;
    let timer: ReturnType<typeof setTimeout> | null = null;
    pyPending.set(id, (outcome) => {
      if (timer) clearTimeout(timer);
      resolve(outcome);
    });
    const execute = () => {
      timer = setTimeout(() => {
        pyPending.delete(id);
        teardownPyWorker();
        resolve({ ok: false, output: [], results: [], timeout: true, error: { message: 'Your code ran too long and was stopped.' } });
      }, RUN_TIMEOUT_MS);
      if (pyWorker) pyWorker.postMessage({ type: 'run', ...payload });
    };
    ensurePyWorker()
      .then(execute)
      .catch((err) => {
        pyPending.delete(id);
        if (timer) clearTimeout(timer);
        resolve({ ok: false, output: [], results: [], error: { message: String(err?.message ?? err) } });
      });
  });
}

/* ---------------- Public runner ---------------- */

let runSeq = 0;

export function runCode(
  language: 'js' | 'py',
  format: RunFormat,
  code: string,
  functionName: string | null,
  tests: LevelTest[],
): Promise<RunOutcome> {
  const id = ++runSeq;
  const payload: RunPayload = { id, format, code, functionName, tests };
  if (language === 'py') return runPy(payload);
  return runJs(payload);
}

export function markHiddenFailures(outcome: RunOutcome, hiddenTests: LevelTest[]): RunOutcome {
  const hiddenNames = new Set(hiddenTests.map((t) => t.name));
  const failed = (outcome.results ?? []).find((r) => !r.pass && hiddenNames.has(r.name));
  return {
    ...outcome,
    results: (outcome.results ?? []).map((r) => ({ ...r, hidden: hiddenNames.has(r.name) })),
    hiddenFailed: failed ? { name: failed.name } : null,
  };
}

export function prewarmPython(): void {
  if (!pyWorker && !pyReady) {
    ensurePyWorker().catch(() => {});
  }
}
