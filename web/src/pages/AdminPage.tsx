import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import { api } from '../api';
import { useAuth, useToast } from '../state';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';

type Tab = 'levels' | 'reports' | 'users' | 'newsletter' | 'ai';

/* ---------------- Level editor form ---------------- */

interface LevelAdmin {
  id: number;
  slug: string;
  trackKey: string;
  order: number;
  title: string;
  theme: string;
  format: string;
  instructions: string;
  starterCode: string;
  solution: string;
  functionName: string | null;
  visibleTests: any;
  hiddenTests: any;
  hints: any;
  xp: number;
  reward: any;
  enabled: boolean;
}

const EMPTY_LEVEL: LevelAdmin = {
  id: 0,
  slug: '',
  trackKey: 'javascript',
  order: 1,
  title: '',
  theme: '',
  format: 'console',
  instructions: '',
  starterCode: '',
  solution: '',
  functionName: null,
  visibleTests: [],
  hiddenTests: [],
  hints: [],
  xp: 25,
  reward: {},
  enabled: true,
};

function LevelForm({ level, onSaved, onClose }: { level: LevelAdmin; onSaved: () => void; onClose: () => void }) {
  const [form, setForm] = useState<LevelAdmin>(level);
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof LevelAdmin, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setBusy(true);
    setError('');
    let vt: any, ht: any, hints: any, reward: any;
    try {
      vt = JSON.parse(String(form.visibleTests ?? '[]'));
      ht = JSON.parse(String(form.hiddenTests ?? '[]'));
      hints = JSON.parse(String(form.hints ?? '[]'));
      reward = JSON.parse(String(form.reward ?? '{}'));
    } catch {
      setError('Visible/hidden tests, hints, and reward must be valid JSON.');
      setBusy(false);
      return;
    }
    const body = {
      slug: form.slug,
      trackKey: form.trackKey,
      order: Number(form.order),
      title: form.title,
      theme: form.theme,
      format: form.format,
      instructions: form.instructions,
      starterCode: form.starterCode,
      solution: form.solution,
      functionName: form.functionName || null,
      visibleTests: vt,
      hiddenTests: ht,
      hints,
      xp: Number(form.xp),
      reward,
      enabled: form.enabled,
    };
    try {
      if (form.id) await api.put(`/api/admin/levels/${form.id}`, body);
      else await api.post('/api/admin/levels', body);
      push('success', form.id ? 'Level updated.' : 'Level created.');
      onSaved();
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose} width={760}>
      <h3 style={{ marginBottom: 4 }}>{form.id ? `Edit: ${form.title}` : 'New level'}</h3>
      <p className="tiny dim" style={{ marginBottom: 14 }}>
        {'JSON fields: tests use { name, input, expected } · console/visual use expected arrays · hidden tests can use { name, forbidden: ["spin"] }.'}
      </p>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2">
        <div className="field">
          <label>Slug</label>
          <input className="input" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
        </div>
        <div className="field">
          <label>Track</label>
          <select className="input" value={form.trackKey} onChange={(e) => set('trackKey', e.target.value)}>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
        </div>
        <div className="field">
          <label>Title</label>
          <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>
        <div className="field">
          <label>Theme</label>
          <input className="input" value={form.theme} onChange={(e) => set('theme', e.target.value)} />
        </div>
        <div className="field">
          <label>Order</label>
          <input className="input" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
        </div>
        <div className="field">
          <label>Format</label>
          <select className="input" value={form.format} onChange={(e) => set('format', e.target.value)}>
            <option value="console">console</option>
            <option value="function">function</option>
            <option value="visual">visual</option>
          </select>
        </div>
        <div className="field">
          <label>XP</label>
          <input className="input" type="number" value={form.xp} onChange={(e) => set('xp', Number(e.target.value))} />
        </div>
        <div className="field">
          <label>Function name (function format)</label>
          <input className="input" value={form.functionName ?? ''} onChange={(e) => set('functionName', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Instructions (supports `code` and **bold**)</label>
        <textarea className="input" rows={4} value={form.instructions} onChange={(e) => set('instructions', e.target.value)} />
      </div>
      <div className="grid-2">
        <div className="field">
          <label>Starter code</label>
          <textarea className="input mono" rows={5} value={form.starterCode} onChange={(e) => set('starterCode', e.target.value)} />
        </div>
        <div className="field">
          <label>Solution</label>
          <textarea className="input mono" rows={5} value={form.solution} onChange={(e) => set('solution', e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        <div className="field">
          <label>Visible tests (JSON)</label>
          <textarea className="input mono" rows={5} value={JSON.stringify(form.visibleTests, null, 1)} onChange={(e) => set('visibleTests', e.target.value)} />
        </div>
        <div className="field">
          <label>Hidden tests (JSON)</label>
          <textarea className="input mono" rows={5} value={JSON.stringify(form.hiddenTests, null, 1)} onChange={(e) => set('hiddenTests', e.target.value)} />
        </div>
      </div>
      <div className="grid-2">
        <div className="field">
          <label>Hints (JSON array of 3)</label>
          <textarea className="input mono" rows={4} value={JSON.stringify(form.hints, null, 1)} onChange={(e) => set('hints', e.target.value)} />
        </div>
        <div className="field">
          <label>Reward (JSON, e.g. {"{ badge: 'first_echo' }"})</label>
          <textarea className="input mono" rows={4} value={JSON.stringify(form.reward, null, 1)} onChange={(e) => set('reward', e.target.value)} />
        </div>
      </div>

      <label className="flex" style={{ gap: 10, marginBottom: 16, cursor: 'pointer' }}>
        <input type="checkbox" checked={form.enabled} onChange={(e) => set('enabled', e.target.checked)} />
        <span className="small">Enabled</span>
      </label>

      <div className="flex">
        <button className="btn grow" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary grow" onClick={save} disabled={busy}>
          {busy ? 'Saving…' : 'Save level'}
        </button>
      </div>
    </Modal>
  );
}

/* ---------------- Moderation ---------------- */

function ReportsTab({ refreshKey }: { refreshKey: number }) {
  const { push } = useToast();
  const [open, setOpen] = useState<any[]>([]);
  const [resolved, setResolved] = useState<any[]>([]);
  const [context, setContext] = useState<any[] | null>(null);

  const load = useCallback(async () => {
    const res = await api.get<{ open: any[]; resolved: any[] }>('/api/admin/reports');
    setOpen(res.open);
    setResolved(res.resolved);
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const resolve = async (id: number) => {
    try {
      await api.post(`/api/admin/reports/${id}/resolve`, { resolution: 'handled' });
      push('info', 'Report resolved.');
      load();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  const deleteMsg = async (msgId: number) => {
    try {
      await api.del(`/api/admin/messages/${msgId}`);
      push('success', 'Message removed (placeholder shown).');
      load();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  const viewContext = async (r: any) => {
    try {
      if (r.room_id) {
        const key = r.room_id === 1 ? 'global' : r.room_id === 2 ? 'javascript' : 'python';
        const res = await api.get<{ messages: any[] }>(`/api/rooms/${key}/messages`);
        setContext(res.messages.slice(-30));
      } else if (r.receiver_name) {
        const other = r.sender_name;
        const res = await api.get<{ messages: any[] }>(`/api/dm/${other}/messages`);
        setContext(res.messages.slice(-30));
      } else {
        setContext([r]);
      }
    } catch {
      setContext([r]);
    }
  };

  return (
    <div>
      <h3 style={{ fontSize: 17, margin: '8px 0 10px' }}>Open reports ({open.length})</h3>
      {open.length === 0 && <div className="empty">Nothing pending.</div>}
      {open.map((r) => (
        <div key={r.reportId} className="card mb">
          <div className="flex" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong>@{r.sender_name}</strong>{' '}
              <ArrowRight size={14} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />{' '}
              {r.room_id ? `#${r.room_title ?? 'room'}` : `@${r.receiver_name ?? '?'}`}
              <span className="tiny dim" style={{ marginLeft: 8 }}>{new Date(r.message_created).toLocaleString()}</span>
            </div>
            <div className="tiny dim">reported by @{r.reporter_name}: {r.reason}</div>
          </div>
          <div className="small mt8" style={{ background: 'var(--bg2)', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}>
            {r.removed ? <em>removed</em> : r.message_content}
          </div>
          <div className="flex mt8">
            <button className="btn btn-sm" onClick={() => viewContext(r)}>Context</button>
            {!r.removed && (
              <button className="btn btn-sm btn-danger" onClick={() => deleteMsg(r.id)}>Remove message</button>
            )}
            <button className="btn btn-sm btn-primary" style={{ marginLeft: 'auto' }} onClick={() => resolve(r.reportId)}>Mark resolved</button>
          </div>
        </div>
      ))}

      <h3 style={{ fontSize: 17, margin: '22px 0 10px' }}>Resolved ({resolved.length})</h3>
      <div className="row-list">
        {resolved.map((r) => (
          <div key={r.reportId} className="user-row">
            <span className="tiny">@{r.sender_name}</span>
            <span className="tiny dim grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {r.message_content ?? '(removed)'}
            </span>
            <span className="tiny dim">by @{r.reporter_name} · {r.resolution}</span>
          </div>
        ))}
      </div>

      {context && (
        <Modal onClose={() => setContext(null)} width={560}>
          <h3 style={{ marginBottom: 12 }}>Conversation context</h3>
          <div className="chat-messages" style={{ maxHeight: 400, overflowY: 'auto' }}>
            {context.map((m: any) => (
              <div key={m.id} className="msg-bubble" style={{ alignSelf: m.senderId === undefined ? 'auto' : undefined, background: 'var(--panel3)' }}>
                <div className="tiny dim">{m.username ?? 'room'}</div>
                {m.removed ? <em>removed by moderation</em> : m.content}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Users tab ---------------- */

function UsersTab() {
  const { push } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [warnUser, setWarnUser] = useState<any>(null);
  const [suspendUser, setSuspendUser] = useState<any>(null);
  const [note, setNote] = useState('');
  const [days, setDays] = useState(1);
  const [permanent, setPermanent] = useState(false);
  const [reason, setReason] = useState('');
  const [convos, setConvos] = useState<any[] | null>(null);

  const load = useCallback(async (query = '') => {
    const res = await api.get<{ users: any[] }>(`/api/admin/users?q=${encodeURIComponent(query)}`);
    setUsers(res.users);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      push('success', msg);
      load(q);
    } catch (e: any) {
      push('error', e.message);
    }
  };

  const viewConvos = async (u: any) => {
    const res = await api.get<{ messages: any[] }>(`/api/admin/users/${u.id}/conversations`);
    setConvos(res.messages);
  };

  return (
    <div>
      <div className="flex mb">
        <input className="input grow" placeholder="Search by username or email…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load(q)} />
        <button className="btn" onClick={() => load(q)}>Search</button>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>XP</th>
            <th>Streak</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                <div className="flex gap8">
                  <Avatar emoji="bot" bg="violet" size="sm" />
                  <strong>{u.username}</strong>
                </div>
              </td>
              <td className="dim">{u.email ?? '(none)'}</td>
              <td>{u.role}</td>
              <td>{u.total_xp_earned}</td>
              <td>
                <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                  <Flame size={14} color="var(--amber)" aria-hidden="true" />
                </span>{' '}
                {u.streak}
              </td>
              <td>
                {u.suspended ? (
                  <span className="chip chip-amber">suspended</span>
                ) : (
                  <span className="chip chip-green">active</span>
                )}
              </td>
              <td>
                <div className="flex" style={{ flexWrap: 'wrap', gap: 6 }}>
                  <button className="btn btn-sm" onClick={() => viewConvos(u)}>Messages</button>
                  {u.role === 'admin' ? (
                    <button className="btn btn-sm" onClick={() => act(() => api.post(`/api/admin/users/${u.id}/role`, { role: 'user' }), 'Revoked admin.')}>Revoke admin</button>
                  ) : (
                    <button className="btn btn-sm" onClick={() => act(() => api.post(`/api/admin/users/${u.id}/role`, { role: 'admin' }), 'Granted admin.')}>Make admin</button>
                  )}
                  <button className="btn btn-sm" onClick={() => { setWarnUser(u); setNote(''); }}>Warn</button>
                  {u.suspended ? (
                    <button className="btn btn-sm btn-primary" onClick={() => act(() => api.post(`/api/admin/users/${u.id}/unsuspend`, {}), 'Unsuspended.')}>Unsuspend</button>
                  ) : (
                    <button className="btn btn-sm btn-danger" onClick={() => { setSuspendUser(u); setDays(1); setPermanent(false); setReason(''); }}>Suspend</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {warnUser && (
        <Modal onClose={() => setWarnUser(null)}>
          <h3>Warn @{warnUser.username}</h3>
          <div className="field">
            <label>Note (sent as a notification)</label>
            <textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Keep it friendly…" />
          </div>
          <div className="flex">
            <button className="btn grow" onClick={() => setWarnUser(null)}>Cancel</button>
            <button className="btn grow" onClick={() => { act(() => api.post(`/api/admin/users/${warnUser.id}/warn`, { note }), 'Warning sent.'); setWarnUser(null); }}>Send warning</button>
          </div>
        </Modal>
      )}

      {suspendUser && (
        <Modal onClose={() => setSuspendUser(null)}>
          <h3>Suspend @{suspendUser.username}</h3>
          <div className="field">
            <label>Duration</label>
            <div className="flex">
              <input className="input" type="number" value={days} min={1} onChange={(e) => setDays(Number(e.target.value))} disabled={permanent} />
              <label className="flex" style={{ gap: 6, whiteSpace: 'nowrap' }}>
                <input type="checkbox" checked={permanent} onChange={(e) => setPermanent(e.target.checked)} />
                permanent
              </label>
            </div>
          </div>
          <div className="field">
            <label>Reason</label>
            <textarea className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why?" />
          </div>
          <div className="flex">
            <button className="btn grow" onClick={() => setSuspendUser(null)}>Cancel</button>
            <button className="btn btn-danger grow" onClick={() => { act(() => api.post(`/api/admin/users/${suspendUser.id}/suspend`, { days, permanent, reason }), 'Suspended.'); setSuspendUser(null); }}>Suspend</button>
          </div>
        </Modal>
      )}

      {convos && (
        <Modal onClose={() => setConvos(null)} width={640}>
          <h3 style={{ marginBottom: 12 }}>User messages</h3>
          <div style={{ maxHeight: 400, overflowY: 'auto' }} className="row-list">
            {convos.map((m) => (
              <div key={m.id} className="user-row">
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="tiny dim">
                    {m.sender_name}{' '}
                    <ArrowRight size={12} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />{' '}
                    {m.room_title ? `#${m.room_title}` : `@${m.receiver_id ?? '?'}`} · {new Date(m.created_at).toLocaleString()}
                  </div>
                  <div className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {m.removed ? <em>removed by moderation</em> : m.content}
                  </div>
                </div>
                {!m.removed && (
                  <button className="btn btn-sm btn-danger" onClick={async () => { await api.del(`/api/admin/messages/${m.id}`); viewConvos(m); }}>Remove</button>
                )}
              </div>
            ))}
            {convos.length === 0 && <div className="empty">No messages.</div>}
          </div>
          <div className="mt">
            <button className="btn" onClick={() => setConvos(null)}>Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Newsletter tab ---------------- */

function NewsletterTab() {
  const { push } = useToast();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [list, setList] = useState<any[]>([]);
  const [configured, setConfigured] = useState(false);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const res = await api.get<{ configured: boolean; newsletters: any[] }>('/api/admin/newsletters');
    setConfigured(res.configured);
    setList(res.newsletters);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const send = async () => {
    setSending(true);
    try {
      const res = await api.post<{ configured: boolean; total: number; delivered: number }>('/api/admin/newsletters', {
        subject,
        body,
      });
      push(
        'success',
        res.configured
          ? `Newsletter sent to ${res.delivered}/${res.total} recipients.`
          : `Newsletter recorded (${res.total} recipients). SMTP is not configured yet, so no emails went out.`,
      );
      setSubject('');
      setBody('');
      load();
    } catch (e: any) {
      push('error', e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="card mb">
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>Send a newsletter</h3>
        {!configured && (
          <div className="alert alert-info">
            SMTP is not configured in server/.env. Newsletters are saved, but no emails are delivered until it is.
          </div>
        )}
        <div className="field">
          <label>Subject</label>
          <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} />
        </div>
        <div className="field">
          <label>Body (plain text, emailed to every user who opted in)</label>
          <textarea className="input" rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={send} disabled={sending || !subject.trim() || !body.trim()}>
          {sending ? 'Sending…' : 'Send to everyone'}
        </button>
      </div>

      <h3 style={{ fontSize: 17, margin: '8px 0 10px' }}>Past newsletters</h3>
      {list.length === 0 && <div className="empty">No newsletters sent yet.</div>}
      <div className="row-list">
        {list.map((n) => (
          <div key={n.id} className="user-row">
            <div className="grow">
              <strong>{n.subject}</strong>
              <div className="tiny dim">
                {new Date(n.sentAt).toLocaleString()} · {n.deliveredCount}/{n.recipientCount} delivered
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- AI level generator tab ---------------- */

interface AiDraft {
  slug: string;
  title: string;
  theme: string;
  format: string;
  instructions: string;
  starterCode: string;
  solution: string;
  functionName: string | null;
  visibleTests: any[];
  hiddenTests: any[];
  hints: string[];
  xp: number;
  reward: any;
}

function AiTab({
  onOpenEditor,
  onSaved,
}: {
  onOpenEditor: (level: LevelAdmin) => void;
  onSaved: () => void;
}) {
  const { push } = useToast();
  const [trackKey, setTrackKey] = useState('javascript');
  const [format, setFormat] = useState('console');
  const [order, setOrder] = useState(1);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<AiDraft | null>(null);
  const [error, setError] = useState('');

  const generate = async () => {
    setGenerating(true);
    setError('');
    setDraft(null);
    try {
      const res = await api.post<{ level: AiDraft }>('/api/admin/ai/generate-level', {
        trackKey,
        format,
        order,
        prompt,
      });
      setDraft(res.level);
      push('success', 'Level generated. Review it, then open it in the editor.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <div className="card mb">
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>AI level generator</h3>
        <p className="tiny dim" style={{ marginBottom: 12 }}>
          Gemini reads the existing levels in the track so new challenges match their tone, difficulty, and test format.
          Requires GOOGLE_AI_API_KEY in server/.env.
        </p>
        <div className="grid-2">
          <div className="field">
            <label>Track</label>
            <select className="input" value={trackKey} onChange={(e) => setTrackKey(e.target.value)}>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
            </select>
          </div>
          <div className="field">
            <label>Order</label>
            <input className="input" type="number" min={1} value={order} onChange={(e) => setOrder(Number(e.target.value))} />
          </div>
        </div>
        <div className="field">
          <label>Format</label>
          <select className="input" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="console">console</option>
            <option value="function">function</option>
            <option value="visual">visual</option>
          </select>
        </div>
        <div className="field">
          <label>What should the level teach? (be as specific as you like)</label>
          <textarea className="input" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. A puzzle about string methods where players must count vowels…" />
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <button className="btn btn-primary" onClick={generate} disabled={generating}>
          {generating ? 'Generating…' : 'Generate level'}
        </button>
      </div>

      {draft && (
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 4 }}>Generated draft</h3>
          <div className="tiny dim" style={{ marginBottom: 12 }}>
            {draft.slug} · order {order} · {draft.format} · {draft.xp} XP
          </div>
          <div className="field">
            <label>Title</label>
            <input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Theme</label>
            <input className="input" value={draft.theme} onChange={(e) => setDraft({ ...draft, theme: e.target.value })} />
          </div>
          <div className="field">
            <label>Instructions</label>
            <textarea className="input mono" rows={5} value={draft.instructions} onChange={(e) => setDraft({ ...draft, instructions: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Starter code</label>
              <textarea className="input mono" rows={5} value={draft.starterCode} onChange={(e) => setDraft({ ...draft, starterCode: e.target.value })} />
            </div>
            <div className="field">
              <label>Solution</label>
              <textarea className="input mono" rows={5} value={draft.solution} onChange={(e) => setDraft({ ...draft, solution: e.target.value })} />
            </div>
          </div>
          <details>
            <summary className="small" style={{ cursor: 'pointer', marginBottom: 8 }}>
              Advanced: tests, hints, reward (JSON)
            </summary>
            <div className="grid-2">
              <div className="field">
                <label>Visible tests</label>
                <textarea className="input mono" rows={4} value={JSON.stringify(draft.visibleTests, null, 1)} readOnly />
              </div>
              <div className="field">
                <label>Hidden tests</label>
                <textarea className="input mono" rows={4} value={JSON.stringify(draft.hiddenTests, null, 1)} readOnly />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Hints</label>
                <textarea className="input mono" rows={4} value={JSON.stringify(draft.hints, null, 1)} readOnly />
              </div>
              <div className="field">
                <label>Reward</label>
                <textarea className="input mono" rows={4} value={JSON.stringify(draft.reward, null, 1)} readOnly />
              </div>
            </div>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              Tests, hints, and rewards are read-only here. Open the level in the editor to tweak them, or keep them as generated.
            </p>
          </details>
          <div className="flex mt8">
            <button className="btn grow" onClick={() => setDraft(null)}>
              Discard
            </button>
            <button
              className="btn btn-primary grow"
              onClick={() =>
                onOpenEditor({
                  id: 0,
                  slug: draft.slug,
                  trackKey,
                  order: Number(order),
                  title: draft.title,
                  theme: draft.theme,
                  format: draft.format,
                  instructions: draft.instructions,
                  starterCode: draft.starterCode,
                  solution: draft.solution,
                  functionName: draft.functionName ?? null,
                  visibleTests: draft.visibleTests ?? [],
                  hiddenTests: draft.hiddenTests ?? [],
                  hints: draft.hints ?? [],
                  xp: Number(draft.xp ?? 25),
                  reward: draft.reward ?? {},
                  enabled: true,
                })
              }
            >
              Open in level editor
            </button>
          </div>
        </div>
      )}

      <button className="btn btn-sm" style={{ marginTop: 12 }} onClick={onSaved}>
        Refresh level list
      </button>
    </div>
  );
}

/* ---------------- Admin page ---------------- */

export function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('levels');
  const [levels, setLevels] = useState<LevelAdmin[]>([]);
  const [tracks, setTracks] = useState<any[]>([]);
  const [editing, setEditing] = useState<LevelAdmin | null>(null);
  const [creating, setCreating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { push } = useToast();

  const loadLevels = useCallback(async () => {
    const res = await api.get<{ levels: LevelAdmin[]; tracks: any[] }>('/api/admin/levels');
    setLevels(res.levels);
    setTracks(res.tracks);
  }, []);

  useEffect(() => {
    if (tab === 'levels') loadLevels();
  }, [tab, loadLevels, refreshKey]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-error">Admins only.</div>
      </div>
    );
  }

  const dup = async (l: LevelAdmin) => {
    try {
      await api.post(`/api/admin/levels/${l.id}/duplicate`, {});
      push('success', 'Duplicated.');
      loadLevels();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  const del = async (l: LevelAdmin) => {
    if (!window.confirm(`Delete level "${l.title}"? This cannot be undone.`)) return;
    try {
      await api.del(`/api/admin/levels/${l.id}`);
      push('success', 'Level deleted.');
      loadLevels();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  const toggleEnabled = async (l: LevelAdmin) => {
    await api.put(`/api/admin/levels/${l.id}`, {
      slug: l.slug, trackKey: l.trackKey, order: l.order, title: l.title, theme: l.theme,
      format: l.format, instructions: l.instructions, starterCode: l.starterCode, solution: l.solution,
      functionName: l.functionName, visibleTests: l.visibleTests, hiddenTests: l.hiddenTests,
      hints: l.hints, xp: l.xp, reward: l.reward, enabled: !l.enabled,
    });
    loadLevels();
  };

  return (
    <div className="container" style={{ maxWidth: 980 }}>
      <section style={{ padding: '30px 0 8px' }} className="flex">
        <h1 style={{ fontSize: 24 }}>Admin panel</h1>
      </section>
      <div className="tabs">
        <button className={`tab ${tab === 'levels' ? 'active' : ''}`} onClick={() => setTab('levels')}>Levels</button>
        <button className={`tab ${tab === 'ai' ? 'active' : ''}`} onClick={() => setTab('ai')}>AI levels</button>
        <button className={`tab ${tab === 'newsletter' ? 'active' : ''}`} onClick={() => setTab('newsletter')}>Newsletter</button>
        <button className={`tab ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>Reports</button>
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Users</button>
      </div>

      {tab === 'levels' && (
        <div>
          <div className="flex mb">
            <div className="grow" />
            <button className="btn btn-primary" onClick={() => setCreating(true)}>+ New level</button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Track</th>
                <th>Slug / Title</th>
                <th>Format</th>
                <th>XP</th>
                <th>On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((l) => (
                <tr key={l.id}>
                  <td>{l.order}</td>
                  <td className="dim">{l.trackKey}</td>
                  <td>
                    <div className="mono tiny">{l.slug}</div>
                    <strong>{l.title}</strong>
                    <div className="tiny dim">{l.theme}</div>
                  </td>
                  <td>{l.format}</td>
                  <td>{l.xp}</td>
                  <td>
                    <input type="checkbox" checked={l.enabled} onChange={() => toggleEnabled(l)} />
                  </td>
                  <td>
                    <div className="flex gap8" style={{ flexWrap: 'wrap' }}>
                      <button className="btn btn-sm" onClick={() => setEditing(l)}>Edit</button>
                      <button className="btn btn-sm" onClick={() => dup(l)}>Duplicate</button>
                      <button className="btn btn-sm btn-danger" onClick={() => del(l)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reports' && <ReportsTab refreshKey={refreshKey} />}
      {tab === 'users' && <UsersTab />}
      {tab === 'newsletter' && <NewsletterTab />}
      {tab === 'ai' && (
        <AiTab
          onSaved={() => setRefreshKey((n) => n + 1)}
          onOpenEditor={(level) => {
            setEditing(level);
            setCreating(false);
          }}
        />
      )}

      {(editing || creating) && (
        <LevelForm
          level={editing ?? { ...EMPTY_LEVEL, trackKey: tracks[0]?.key ?? 'javascript', order: (levels.length + 1) }}
          onSaved={() => setRefreshKey((n) => n + 1)}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}
