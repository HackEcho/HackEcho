import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useProgress } from '../lib/useProgress';
import { TrackIcon } from '../components/TrackIcon';

export function Learn() {
  const { progress, loading } = useProgress();

  const tracks = progress?.tracks ?? [
    {
      key: 'javascript',
      title: 'JavaScript Track',
      language: 'js',
      description: 'Make the browser do your bidding, one challenge at a time.',
      levels: [],
    },
    {
      key: 'python',
      title: 'Python Track',
      language: 'py',
      description: 'Speak Python fluently, from your first print to your last loop.',
      levels: [],
    },
  ];

  return (
    <div className="container">
      <section style={{ padding: '36px 0 12px' }}>
        <h1 className="section-title" style={{ textAlign: 'left', fontSize: 28 }}>
          Pick a track
        </h1>
        <p className="muted">
          {progress ? (
            <>
              {progress.stats.solved} solved · {progress.stats.skipped} skipped ·{' '}
              <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                <Flame size={14} color="var(--amber)" aria-hidden="true" />
              </span>{' '}
              {progress.user.streak}-day streak
            </>
          ) : (
            'Two tracks with the same order: variables, conditionals, loops, then functions. Switch anytime.'
          )}
        </p>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="track-grid">
          {tracks.map((t) => {
            const solvedCount = t.levels.filter((l) => l.status === 'solved').length;
            const pct = t.levels.length ? Math.round((solvedCount / t.levels.length) * 100) : 0;
            return (
              <div key={t.key} className="card track-card card-hover">
                <div className="t-head">
                  <span className="t-icon">
                    <TrackIcon language={t.language === 'js' ? 'js' : 'py'} size={26} />
                  </span>
                  <span className="t-title">{t.title}</span>
                </div>
                <p className="t-desc">{t.description}</p>
                {t.levels.length > 0 && (
                  <>
                    <div className="flex" style={{ justifyContent: 'space-between' }}>
                      <span className="tiny dim">
                        {solvedCount}/{t.levels.length} levels
                      </span>
                      <span className="tiny dim">{pct}%</span>
                    </div>
                    <div className="track-progress-bar">
                      <div className="fill" style={{ width: `${pct}%` }} />
                    </div>
                  </>
                )}
                <Link to={`/tracks/${t.key}`} className="btn btn-block">
                  {progress ? 'Open track map' : t.levels.length ? 'Continue' : 'Start'}
                </Link>
              </div>
            );
          })}
        </div>

        {!loading && !progress && (
          <div className="alert alert-info mt">
            <strong>Playing as guest.</strong> You can try the first level of each track for free. {' '}
            <Link to="/level/js-first-echo">Start JavaScript</Link> or <Link to="/level/py-first-echo">Start Python</Link>.
            <br />
            <Link to="/auth?mode=signup" className="btn btn-sm btn-primary mt8">
              Sign up to save your progress
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
