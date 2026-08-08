import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { useProgress } from '../lib/useProgress';
import { Avatar } from '../components/Avatar';
import { RewardIcon } from '../components/RewardIcon';
import { TrackIcon } from '../components/TrackIcon';
import { useAuth } from '../state';

export function Dashboard() {
  const { user: authUser, loading: authLoading } = useAuth();
  const { progress, loading, reload } = useProgress();

  if (authLoading || (authUser && loading)) {
    return (
      <div className="container loading-screen">
        <div className="spinner" />
        <div>Loading dashboard…</div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="alert alert-info">Sign in to see your dashboard.</div>
        <Link to="/auth?mode=login" className="btn btn-primary">Sign in</Link>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="container-narrow" style={{ paddingTop: 60 }}>
        <div className="card">
          <h1 style={{ marginTop: 0 }}>Dashboard unavailable</h1>
          <p className="muted">
            You are signed in, but your progress could not be loaded right now.
          </p>
          <div className="flex mt8">
            <button className="btn btn-primary" onClick={reload}>
              Try again
            </button>
            <Link to="/learn" className="btn btn-ghost">
              Go to learn
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { user, tracks, badges, stats } = progress;
  const levelProgress = (user.level - 1) * 50;
  const xpIntoLevel = user.xp - levelProgress;

  return (
    <div className="container">
      <section style={{ padding: '30px 0 8px' }} className="flex flex-wrap">
        <Avatar emoji={user.avatar} bg={user.avatarBg} size="xl" />
        <div>
          <h1 style={{ margin: 0, fontSize: 26 }}>{user.username}</h1>
          <p className="muted small" style={{ margin: '2px 0 0' }}>
            Level {user.level} · {user.xp} XP ·{' '}
            <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
              <Flame size={14} color="var(--amber)" aria-hidden="true" />
            </span>{' '}
            {user.streak}-day streak
          </p>
          <div className="flex mt8">
            <Link to={`/profile/${user.username}`} className="btn btn-sm">Profile</Link>
            <Link to="/settings" className="btn btn-sm btn-ghost">Settings</Link>
          </div>
        </div>
        <div className="grow" />
      </section>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="stat-grid">
          <div className="stat highlight">
            <div className="s-value">{user.xp}</div>
            <div className="s-label">Total XP</div>
          </div>
          <div className="stat">
            <div className="s-value">{user.level}</div>
            <div className="s-label">Level</div>
          </div>
          <div className="stat">
            <div className="s-value">
              <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                <Flame size={18} color="var(--amber)" aria-hidden="true" />
              </span>{' '}
              {user.streak}
            </div>
            <div className="s-label">Streak</div>
          </div>
          <div className="stat">
            <div className="s-value">{badges.length}</div>
            <div className="s-label">Badges</div>
          </div>
          <div className="stat">
            <div className="s-value">{stats.solved}</div>
            <div className="s-label">Levels solved</div>
          </div>
          <div className="stat">
            <div className="s-value">{stats.skipped}</div>
            <div className="s-label">Skipped</div>
          </div>
        </div>

        <div className="grid-2">
          {tracks.map((t) => {
            const solved = t.levels.filter((l) => l.status === 'solved').length;
            const next = t.levels.find((l) => l.unlocked && l.status !== 'solved' && l.status !== 'skipped');
            const pct = t.levels.length ? Math.round((solved / t.levels.length) * 100) : 0;
            return (
              <div key={t.key} className="card">
                <div className="flex" style={{ justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, fontSize: 17 }}>
                    <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                      <TrackIcon language={t.language === 'js' ? 'js' : 'py'} size={20} />
                    </span>{' '}
                    {t.title}
                  </h3>
                  <span className="chip chip-green">{solved}/{t.levels.length}</span>
                </div>
                <div className="track-progress-bar mt8">
                  <div className="fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex mt8">
                  {next ? (
                    <Link to={`/level/${next.slug}`} className="btn btn-sm btn-primary">
                      {next.status === 'skipped' ? 'Retry:' : 'Next:'} {next.title}{' '}
                      <ArrowRight size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
                    </Link>
                  ) : solved === t.levels.length && t.levels.length > 0 ? (
                    <span className="chip chip-green">Track complete!</span>
                  ) : (
                    <Link to={`/tracks/${t.key}`} className="btn btn-sm">
                      Open map
                    </Link>
                  )}
                  <Link to={`/tracks/${t.key}`} className="btn btn-sm btn-ghost">
                    Track map
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <h3 style={{ margin: '26px 0 12px' }}>Your badges</h3>
        {badges.length === 0 ? (
          <div className="empty">No badges yet. Solve your first level to earn one!</div>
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

        <div className="flex mt">
          <Link to="/learn" className="btn">Browse tracks</Link>
          <Link to="/leaderboard" className="btn">Leaderboard</Link>
        </div>
      </section>
    </div>
  );
}
