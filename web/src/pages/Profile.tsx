import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Flame } from 'lucide-react';
import { api, User } from '../api';
import { useAuth, useToast } from '../state';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { RewardIcon } from '../components/RewardIcon';
import { TrackIcon } from '../components/TrackIcon';

interface ProfileData {
  profile: User & { createdAt: string };
  badges: { key: string; title: string; description: string; icon: string }[];
  trackProgress: { key: string; title: string; solved: number; total: number }[];
  relationship: {
    isSelf: boolean;
    isFriend: boolean;
    isBlocked: boolean;
    blockedBy: boolean;
    request: 'none' | 'outgoing' | 'incoming';
  };
}

export function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<ProfileData | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api.get<ProfileData>(`/api/users/${username}`);
      setData(res);
    } catch (e: any) {
      setError(e.message);
    }
  }, [username]);

  useEffect(() => {
    load();
  }, [load]);

  const action = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try {
      await fn();
      push('success', msg);
      await load();
    } catch (e: any) {
      push('error', e.message);
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-error">{error}</div>
        <Link to="/" className="btn">
          <ArrowLeft size={16} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Home
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  const { profile, badges, trackProgress, relationship } = data;
  const totalSolved = trackProgress.reduce((s, t) => s + t.solved, 0);

  return (
    <div className="container-narrow">
      <section className="flex flex-wrap" style={{ padding: '36px 0 8px', gap: 18 }}>
        <Avatar emoji={profile.avatar} bg={profile.avatarBg} size="xl" />
        <div className="grow" style={{ minWidth: 220 }}>
          <h1 style={{ margin: 0, fontSize: 26 }}>
            {profile.username}
            {profile.role === 'admin' && <span className="chip chip-violet" style={{ marginLeft: 8 }}>admin</span>}
          </h1>
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            Level {profile.level} · {profile.xp} XP ·{' '}
            <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
              <Flame size={14} color="var(--amber)" aria-hidden="true" />
            </span>{' '}
            {profile.streak} streak · joined {new Date(profile.createdAt).toLocaleDateString()}
          </p>
          {profile.bio && <p className="small" style={{ marginTop: 8 }}>{profile.bio}</p>}
          <div className="flex mt8">
            {relationship.isSelf && (
              <Link to="/settings" className="btn btn-sm">Edit profile</Link>
            )}
            {!relationship.isSelf && (
              <>
                {relationship.blockedBy ? (
                  <span className="chip chip-amber">This user has blocked you</span>
                ) : relationship.isFriend ? (
                  <>
                    <Link to={`/dm/${profile.username}`} className="btn btn-sm btn-primary">Message</Link>
                    <button
                      className="btn btn-sm"
                      disabled={busy}
                      onClick={() => action(() => api.post('/api/friends/remove', { username: profile.username }), 'Removed friend.')}
                    >
                      Remove friend
                    </button>
                  </>
                ) : relationship.request === 'incoming' ? (
                  <>
                    <button
                      className="btn btn-sm btn-primary"
                      disabled={busy}
                      onClick={() => action(() => api.post('/api/friends/accept', { username: profile.username }), 'You are now friends!')}
                    >
                      Accept request
                    </button>
                    <button className="btn btn-sm" disabled={busy} onClick={() => action(() => api.post('/api/friends/decline', { username: profile.username }), 'Request declined.')}>
                      Decline
                    </button>
                  </>
                ) : relationship.request === 'outgoing' ? (
                  <span className="chip">Request sent…</span>
                ) : relationship.isBlocked ? (
                  <button className="btn btn-sm" onClick={() => action(() => api.del(`/api/users/settings/blocks/${profile.username}`), 'Unblocked.')}>
                    Unblock
                  </button>
                ) : (
                  <>
                    <button className="btn btn-sm btn-primary" disabled={busy} onClick={() => action(() => api.post('/api/friends/request', { username: profile.username }), 'Friend request sent!')}>
                      Add friend
                    </button>
                    <Link to={`/dm/${profile.username}`} className="btn btn-sm">Message</Link>
                  </>
                )}
                {!relationship.isBlocked && !relationship.blockedBy && (
                  <button className="btn btn-sm btn-danger" onClick={() => setConfirmBlock(true)}>
                    Block
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <h3 style={{ fontSize: 17 }}>Track progress</h3>
        {trackProgress.length === 0 && <div className="empty">No progress yet.</div>}
        <div className="row-list">
          {trackProgress.map((t) => (
            <div key={t.key} className="user-row">
              <TrackIcon language={t.key === 'javascript' ? 'js' : 'py'} size={24} />
              <div className="grow">
                <strong>{t.title}</strong>
                <div className="tiny dim">
                  {t.solved}/{t.total} solved
                </div>
              </div>
              <div style={{ width: 120 }}>
                <div className="track-progress-bar">
                  <div className="fill" style={{ width: `${t.total ? Math.round((t.solved / t.total) * 100) : 0}%` }} />
                </div>
              </div>
              <Link to={`/tracks/${t.key}`} className="btn btn-sm btn-ghost">
                Map
              </Link>
            </div>
          ))}
        </div>

        <h3 style={{ fontSize: 17, marginTop: 26 }}>
          Badges <span className="tiny dim">({badges.length})</span>
        </h3>
        {badges.length === 0 ? (
          <div className="empty">No badges yet.</div>
        ) : (
          <div className="badge-grid">
            {badges.map((b) => (
              <div key={b.key} className="badge-card earned">
                <div className="b-icon">
                  <RewardIcon icon={b.icon} size={30} style={{ color: 'var(--cyan)' }} />
                </div>
                <div className="b-title">{b.title}</div>
                <div className="b-desc">{b.description}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {confirmBlock && (
        <Modal onClose={() => setConfirmBlock(false)}>
          <h3>Block {profile.username}?</h3>
          <p className="muted small">
            They won't be able to message you or send friend requests. You can unblock later in Settings.
          </p>
          <div className="flex">
            <button className="btn grow" onClick={() => setConfirmBlock(false)}>Cancel</button>
            <button
              className="btn btn-danger grow"
              onClick={async () => {
                await action(() => api.post('/api/users/settings/blocks', { username: profile.username }), `Blocked ${profile.username}.`);
                setConfirmBlock(false);
                navigate('/settings');
              }}
            >
              Block
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
