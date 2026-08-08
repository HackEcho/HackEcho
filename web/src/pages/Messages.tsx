import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth, useToast } from '../state';
import { Avatar } from '../components/Avatar';

interface Convo {
  user: { id: number; username: string; avatar: string; avatarBg: string } | null;
  last: { content: string | null; removed: boolean; createdAt: string; fromMe: boolean } | null;
  isFriend: boolean;
}

interface RequestMsg {
  id: number;
  content: string;
  createdAt: string;
  sender: { id: number; username: string; avatar: string; avatarBg: string };
}

export function Messages() {
  const { push } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [convos, setConvos] = useState<Convo[]>([]);
  const [requests, setRequests] = useState<RequestMsg[]>([]);

  const load = useCallback(async () => {
    try {
      const [dms, req] = await Promise.all([
        api.get<{ conversations: Convo[] }>('/api/dms'),
        api.get<{ requests: RequestMsg[] }>('/api/requests'),
      ]);
      setConvos(dms.conversations);
      setRequests(req.requests);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      push('success', msg);
      await load();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  if (!user) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-info">Sign in to see your messages.</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <section style={{ padding: '30px 0 8px' }} className="flex">
        <div className="grow">
          <h1 style={{ fontSize: 24 }}>Messages</h1>
        </div>
        <Link to="/dm/new" className="btn btn-primary">New message</Link>
      </section>

      {requests.length > 0 && (
        <section className="mb">
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>
            Message requests <span className="chip chip-amber">pending</span>
          </h3>
          <div className="row-list">
            {requests.map((r) => (
              <div key={r.id} className="user-row">
                <Link to={`/profile/${r.sender.username}`} className="flex gap8">
                  <Avatar emoji={r.sender.avatar} bg={r.sender.avatarBg} size="sm" />
                  <strong>{r.sender.username}</strong>
                </Link>
                <div className="grow small muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.content}
                </div>
                <div className="u-actions">
                  <button className="btn btn-sm btn-primary" onClick={() => act(() => api.post('/api/requests/accept', { username: r.sender.username }), 'Request accepted. You are now friends!')}>
                    Accept
                  </button>
                  <button className="btn btn-sm" onClick={() => act(() => api.post('/api/requests/decline', { username: r.sender.username }), 'Request declined.')}>
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <h3 style={{ fontSize: 16, marginBottom: 10 }}>Conversations</h3>
      {convos.length === 0 ? (
        <div className="empty">
          <p>No conversations yet.</p>
          <p className="tiny">Message a friend to start chatting, or message a non-friend and it lands in their requests inbox.</p>
        </div>
      ) : (
        <div className="row-list">
          {convos.map((c) => {
            const u = c.user;
            if (!u) return null;
            return (
              <div key={u.id} className="convo-row" onClick={() => navigate(`/dm/${u.username}`)}>
                <Avatar emoji={u.avatar} bg={u.avatarBg} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="flex">
                    <strong>{u.username}</strong>
                    {!c.isFriend && <span className="chip chip-amber">not friends</span>}
                  </div>
                  <div className="convo-last">
                    {c.last ? (c.last.removed ? <em>message removed by moderation</em> : `${c.last.fromMe ? 'You: ' : ''}${c.last.content}`) : ''}
                  </div>
                </div>
                {c.last && <span className="convo-time">{timeAgo(c.last.createdAt)}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString();
}
