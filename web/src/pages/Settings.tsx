import { useEffect, useState } from 'react';
import { useAuth, useToast } from '../state';
import { api } from '../api';
import { Avatar } from '../components/Avatar';

const AVATARS = ['bot', 'panda', 'sparkles', 'turtle', 'snail', 'ghost', 'rocket', 'star', 'crown', 'heart', 'rabbit', 'bug', 'bird', 'dog', 'cat', 'fish'];
const BG_COLORS = ['violet', 'cyan', 'rose', 'amber', 'green', 'blue', 'gray'];

export function Settings() {
  const { user, setUser, refresh } = useAuth();
  const { push } = useToast();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('bot');
  const [avatarBg, setAvatarBg] = useState('violet');
  const [leaderboardVisible, setLeaderboardVisible] = useState(true);
  const [emailOptIn, setEmailOptIn] = useState(true);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [blocks, setBlocks] = useState<{ username: string; avatar: string; avatarBg: string }[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setUsername(user.username);
    setBio(user.bio);
    setAvatar(user.avatar);
    setAvatarBg(user.avatarBg);
    setLeaderboardVisible(true);
    api.get<{ blocks: any[] }>('/api/users/settings/blocks').then((r) => setBlocks(r.blocks)).catch(() => {});
    api.get<{ user: any }>('/api/auth/me').then((r) => {
      const u = r.user as any;
      setLeaderboardVisible(u.leaderboardVisible !== undefined ? !!u.leaderboardVisible : true);
      setEmailOptIn(u.emailOptIn !== undefined ? !!u.emailOptIn : true);
    }).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-info">Sign in to manage your settings.</div>
      </div>
    );
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.patch<{ user: any }>('/api/users/settings', {
        username,
        bio,
        avatar,
        avatarBg,
        leaderboardVisible,
        emailOptIn,
      });
      setUser(res.user);
      refresh();
      push('success', 'Profile updated.');
    } catch (err: any) {
      push('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/api/auth/change-password', { current, next });
      setCurrent('');
      setNext('');
      push('success', 'Password changed.');
    } catch (err: any) {
      push('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const unblock = async (username: string) => {
    try {
      await api.del(`/api/users/settings/blocks/${username}`);
      setBlocks((b) => b.filter((x) => x.username !== username));
      push('info', `Unblocked ${username}.`);
    } catch (err: any) {
      push('error', err.message);
    }
  };

  return (
    <div className="container-narrow">
      <section style={{ padding: '30px 0 8px' }}>
        <h1 style={{ fontSize: 24 }}>Settings</h1>
      </section>

      <form onSubmit={saveProfile} className="card mb">
        <h3 style={{ fontSize: 16, marginBottom: 14 }}>Profile</h3>
        <div className="field">
          <label>Username</label>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={20} />
        </div>
        <div className="field">
          <label>Bio</label>
          <textarea className="input" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} placeholder="A short line about you…" />
        </div>
        <div className="field">
          <label>Avatar</label>
          <div className="flex flex-wrap" style={{ gap: 6 }}>
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAvatar(a)}
                className="btn btn-sm btn-ghost"
                style={a === avatar ? { borderColor: 'var(--cyan)', background: 'rgba(0,82,255,0.1)' } : undefined}
              >
                <Avatar emoji={a} bg={avatarBg} size="sm" />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Avatar color</label>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {BG_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setAvatarBg(c)}
                className="btn btn-sm btn-ghost"
                style={c === avatarBg ? { borderColor: 'var(--cyan)' } : undefined}
              >
                <Avatar emoji={avatar} bg={c} size="sm" />
              </button>
            ))}
          </div>
        </div>
        <label className="flex" style={{ gap: 10, cursor: 'pointer', marginBottom: 8 }}>
          <input type="checkbox" checked={leaderboardVisible} onChange={(e) => setLeaderboardVisible(e.target.checked)} />
          <span className="small">Show me on public leaderboards</span>
        </label>
        <label className="flex" style={{ gap: 10, cursor: 'pointer', marginBottom: 14 }}>
          <input type="checkbox" checked={emailOptIn} onChange={(e) => setEmailOptIn(e.target.checked)} />
          <span className="small">Email me about friend requests, messages, and newsletters</span>
        </label>
        <button className="btn btn-primary" disabled={busy}>
          Save changes
        </button>
      </form>

      <form onSubmit={changePassword} className="card mb">
        <h3 style={{ fontSize: 16, marginBottom: 14 }}>Change password</h3>
        <div className="field">
          <label>Current password</label>
          <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </div>
        <div className="field">
          <label>New password</label>
          <input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)} minLength={6} />
        </div>
        <button className="btn" disabled={busy}>
          Update password
        </button>
      </form>

      <div className="card">
        <h3 style={{ fontSize: 16, marginBottom: 10 }}>
          Blocked users <span className="tiny dim">({blocks.length})</span>
        </h3>
        {blocks.length === 0 ? (
          <div className="empty">No blocked users.</div>
        ) : (
          <div className="row-list">
            {blocks.map((b) => (
              <div key={b.username} className="user-row">
                <Avatar emoji={b.avatar} bg={b.avatarBg} size="sm" />
                <strong>{b.username}</strong>
                <div className="u-actions">
                  <button className="btn btn-sm" onClick={() => unblock(b.username)}>
                    Unblock
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
