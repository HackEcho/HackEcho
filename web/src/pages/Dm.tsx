import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api';
import { useAuth, useToast } from '../state';
import { Avatar } from '../components/Avatar';
import { timeAgo } from './Messages';

interface Msg {
  id: number;
  senderId: number;
  content: string | null;
  removed: boolean;
  isRequest: boolean;
  createdAt: string;
}

interface Thread {
  messages: Msg[];
  other: { id: number; username: string; avatar: string; avatarBg: string } | null;
}

export function Dm() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const { push } = useToast();
  const [thread, setThread] = useState<Thread>({ messages: [], other: null });
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Thread>(`/api/dm/${username}/messages`);
      setThread(res);
    } catch (e: any) {
      push('error', e.message);
    }
  }, [username, push]);

  useEffect(() => {
    if (!username) return;
    setThread({ messages: [], other: null });
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [username, load]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [thread.messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    try {
      await api.post(`/api/dm/${username}/messages`, { content: draft });
      setDraft('');
      await load();
    } catch (err: any) {
      push('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!username) {
    return <NewMessage />;
  }

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <section style={{ padding: '26px 0 10px' }} className="flex">
        {thread.other ? (
          <Link to={`/profile/${thread.other.username}`} className="flex gap8">
            <Avatar emoji={thread.other.avatar} bg={thread.other.avatarBg} />
            <div>
              <div style={{ fontWeight: 800 }}>{thread.other.username}</div>
              <div className="tiny dim">direct message</div>
            </div>
          </Link>
        ) : (
          <h1 style={{ fontSize: 20 }}>@{username}</h1>
        )}
        <Link to="/messages" className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }}>
          <ArrowLeft size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> All messages
        </Link>
      </section>

      <div className="chat-window">
        <div className="chat-messages" ref={scrollRef}>
          {thread.messages.length === 0 && (
            <div className="empty">
              No messages yet.{' '}
              {thread.other && !isFriendStatus(thread.other.id, thread.messages) ? (
                <span className="tiny">If you're not friends yet, your first message will land in their requests inbox.</span>
              ) : null}
            </div>
          )}
          {thread.messages.map((m) => (
            <div key={m.id}>
              <div className={`msg-bubble ${m.senderId === user?.id ? 'msg-mine' : 'msg-theirs'}`}>
                {m.removed ? <span className="msg-removed">message removed by moderation</span> : m.content}
              </div>
              <div className="msg-meta" style={{ textAlign: m.senderId === user?.id ? 'right' : 'left' }}>
                {timeAgo(m.createdAt)}
                {m.isRequest ? ' · request' : ''}
              </div>
            </div>
          ))}
        </div>
        <form className="chat-input" onSubmit={send}>
          <input
            className="input grow"
            placeholder="Write a message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={2000}
          />
          <button className="btn btn-primary" disabled={busy || !draft.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

function isFriendStatus(otherId: number, messages: Msg[]): boolean {
  return messages.some((m) => m.senderId !== otherId);
}

function NewMessage() {
  const { user } = useAuth();
  const { push } = useToast();
  const [username, setUsername] = useState('');
  const [draft, setDraft] = useState('');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    try {
      await api.post(`/api/dm/${username}/messages`, { content: draft.trim() || 'Hi!' });
      window.location.href = `/dm/${username}`;
    } catch (err: any) {
      push('error', err.message);
    }
  };

  if (!user) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-info">Sign in to message people.</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <section style={{ padding: '30px 0 8px' }}>
        <h1 style={{ fontSize: 22 }}>New message</h1>
      </section>
      <form className="card" onSubmit={send}>
        <div className="field">
          <label>Username</label>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="friend_username" required />
        </div>
        <div className="field">
          <label>First message</label>
          <textarea className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Say hi!" maxLength={2000} />
        </div>
        <button className="btn btn-primary btn-block">Send message</button>
        <p className="tiny dim mt8">
          If you're not friends yet, this lands in their <strong>requests inbox</strong>. Accepting makes you friends.
        </p>
      </form>
    </div>
  );
}
