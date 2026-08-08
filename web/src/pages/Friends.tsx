import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../state';
import { Avatar } from '../components/Avatar';

interface FriendData {
  friends: { id: number; username: string; avatar: string; avatarBg: string; since: string }[];
  incoming: { id: number; since: string; user: { id: number; username: string; avatar: string; avatarBg: string } }[];
  outgoing: { id: number; since: string; user: { id: number; username: string; avatar: string; avatarBg: string } }[];
}

export function Friends() {
  const { push } = useToast();
  const [data, setData] = useState<FriendData | null>(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<{ id: number; username: string; avatar: string; avatarBg: string }[]>([]);
  const [searching, setSearching] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<FriendData>('/api/friends');
      setData(res);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const doSearch = async () => {
    if (!q.trim()) return;
    setSearching(true);
    try {
      const res = await api.get<{ users: any[] }>(`/api/users/search?q=${encodeURIComponent(q)}`);
      setResults(res.users);
    } catch (e: any) {
      push('error', e.message);
    } finally {
      setSearching(false);
    }
  };

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      push('success', msg);
      await load();
    } catch (e: any) {
      push('error', e.message);
    }
  };

  return (
    <div className="container-narrow">
      <section style={{ padding: '30px 0 8px' }}>
        <h1 style={{ fontSize: 24 }}>Friends</h1>
        <p className="muted small">Connect with username searches or invite links. Friend views are more fun.</p>
      </section>

      <section className="card mb" style={{ padding: 14 }}>
        <div className="flex">
          <input
            className="input grow"
            placeholder="Search usernames…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doSearch()}
          />
          <button className="btn" onClick={doSearch} disabled={searching}>
            {searching ? '…' : 'Search'}
          </button>
        </div>
        {results.length > 0 && (
          <div className="row-list mt">
            {results.map((r) => {
              const isFriend = data?.friends.some((f) => f.id === r.id);
              return (
                <div key={r.id} className="user-row">
                  <Link to={`/profile/${r.username}`} className="flex gap8">
                    <Avatar emoji={r.avatar} bg={r.avatarBg} size="sm" />
                    <strong>{r.username}</strong>
                  </Link>
                  <div className="u-actions">
                    {isFriend ? (
                      <Link to={`/dm/${r.username}`} className="btn btn-sm btn-primary">Message</Link>
                    ) : (
                      <button className="btn btn-sm" onClick={() => act(() => api.post('/api/friends/request', { username: r.username }), `Request sent to ${r.username}.`)}>
                        Add friend
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {data && data.incoming.length > 0 && (
        <section className="mb">
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>Incoming requests</h3>
          <div className="row-list">
            {data.incoming.map((r) => (
              <div key={r.id} className="user-row">
                <Link to={`/profile/${r.user.username}`} className="flex gap8">
                  <Avatar emoji={r.user.avatar} bg={r.user.avatarBg} size="sm" />
                  <strong>{r.user.username}</strong>
                </Link>
                <div className="u-actions">
                  <button className="btn btn-sm btn-primary" onClick={() => act(() => api.post('/api/friends/accept', { username: r.user.username }), 'You are now friends!')}>
                    Accept
                  </button>
                  <button className="btn btn-sm" onClick={() => act(() => api.post('/api/friends/decline', { username: r.user.username }), 'Declined.')}>
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb">
        <h3 style={{ fontSize: 16, marginBottom: 10 }}>Friends ({data?.friends.length ?? 0})</h3>
        {data && data.friends.length === 0 ? (
          <div className="empty">
            No friends yet. Search for a username above, or share your invite link:
            <br />
            <code className="pill-code" style={{ marginTop: 8, display: 'inline-block' }}>
              {`${window.location.origin}/profile/${data ? 'you' : 'you'}`}
            </code>
          </div>
        ) : (
          <div className="row-list">
            {data?.friends.map((f) => (
              <div key={f.id} className="user-row">
                <Link to={`/profile/${f.username}`} className="flex gap8">
                  <Avatar emoji={f.avatar} bg={f.avatarBg} size="sm" />
                  <strong>{f.username}</strong>
                </Link>
                <div className="u-actions">
                  <Link to={`/dm/${f.username}`} className="btn btn-sm btn-primary">Message</Link>
                  <Link to={`/profile/${f.username}`} className="btn btn-sm btn-ghost">Profile</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {data && data.outgoing.length > 0 && (
        <section>
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>Sent requests</h3>
          <div className="row-list">
            {data.outgoing.map((r) => (
              <div key={r.id} className="user-row">
                <Link to={`/profile/${r.user.username}`} className="flex gap8">
                  <Avatar emoji={r.user.avatar} bg={r.user.avatarBg} size="sm" />
                  <strong>{r.user.username}</strong>
                </Link>
                <span className="tiny dim">pending…</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
