import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api';
import { useAuth, useToast } from '../state';
import { Avatar } from '../components/Avatar';
import { timeAgo } from './Messages';
import { Modal } from '../components/Modal';

interface RoomMsg {
  id: number;
  senderId: number;
  username: string;
  avatar: string;
  avatarBg: string;
  content: string | null;
  removed: boolean;
  createdAt: string;
}

export function Room() {
  const { key } = useParams<{ key: string }>();
  const { user } = useAuth();
  const { push } = useToast();
  const [messages, setMessages] = useState<RoomMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [reportMsg, setReportMsg] = useState<RoomMsg | null>(null);
  const [reportReason, setReportReason] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ messages: RoomMsg[] }>(`/api/rooms/${key}/messages`);
      setMessages(res.messages);
    } catch {
      // ignore
    }
  }, [key]);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    try {
      await api.post(`/api/rooms/${key}/messages`, { content: draft });
      setDraft('');
      await load();
    } catch (err: any) {
      push('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitReport = async () => {
    if (!reportMsg) return;
    try {
      await api.post(`/api/messages/${reportMsg.id}/report`, { reason: reportReason || 'Inappropriate content' });
      push('success', 'Report sent. Admins will review it.');
      setReportMsg(null);
      setReportReason('');
    } catch (e: any) {
      push('error', e.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <section style={{ padding: '26px 0 10px' }} className="flex">
        <div>
          <h1 style={{ fontSize: 20, margin: 0 }}>#{key}</h1>
          <div className="tiny dim">public room</div>
        </div>
        <Link to="/rooms" className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }}>
          <ArrowLeft size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> All rooms
        </Link>
      </section>

      <div className="chat-window">
        <div className="chat-messages" ref={scrollRef}>
          {messages.length === 0 && <div className="empty">No messages yet. Say hi!</div>}
          {messages.map((m) => (
            <div key={m.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Link to={`/profile/${m.username}`}>
                <Avatar emoji={m.avatar} bg={m.avatarBg} size="sm" />
              </Link>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="flex" style={{ gap: 8 }}>
                  <Link to={`/profile/${m.username}`} style={{ fontWeight: 700, color: 'var(--text)', fontSize: 13 }}>
                    {m.username}
                    {m.senderId === user?.id ? ' (you)' : ''}
                  </Link>
                  <span className="tiny dim">{timeAgo(m.createdAt)}</span>
                  {m.senderId !== user?.id && (
                    <button className="tiny" style={{ color: 'var(--dim)', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setReportMsg(m)}>
                      report
                    </button>
                  )}
                </div>
                <div className={`msg-bubble ${m.senderId === user?.id ? 'msg-mine' : 'msg-theirs'}`} style={{ maxWidth: '90%', marginTop: 3 }}>
                  {m.removed ? <span className="msg-removed">message removed by moderation</span> : m.content}
                </div>
              </div>
            </div>
          ))}
        </div>
        <form className="chat-input" onSubmit={send}>
          <input
            className="input grow"
            placeholder={`Message #${key}…`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={1000}
          />
          <button className="btn btn-primary" disabled={busy || !draft.trim()}>
            Send
          </button>
        </form>
      </div>

      {reportMsg && (
        <Modal onClose={() => setReportMsg(null)}>
          <h3 style={{ fontSize: 18 }}>Report message</h3>
          <p className="muted small">
            From <strong>@{reportMsg.username}</strong>: “{reportMsg.content}”
          </p>
          <div className="field">
            <label>Reason</label>
            <textarea className="input" value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Spam, abuse, harassment…" maxLength={500} />
          </div>
          <div className="flex">
            <button className="btn grow" onClick={() => setReportMsg(null)}>Cancel</button>
            <button className="btn btn-danger grow" onClick={submitReport}>Submit report</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
