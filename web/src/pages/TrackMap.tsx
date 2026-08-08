import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProgress } from '../lib/useProgress';
import { LevelMap } from '../components/LevelMap';
import { TrackIcon } from '../components/TrackIcon';

export function TrackMap() {
  const { key } = useParams<{ key: string }>();
  const { progress, loading } = useProgress();

  if (loading) {
    return (
      <div className="container loading-screen">
        <div className="spinner" />
        <div>Loading track…</div>
      </div>
    );
  }

  const track = progress?.tracks.find((t) => t.key === key) ?? (key === 'javascript' || key === 'python' ? undefined : undefined);

  if (!track) {
    return (
      <div className="container-narrow" style={{ paddingTop: 50 }}>
        <div className="alert alert-error">Track not found.</div>
        <Link to="/learn" className="btn">
          <ArrowLeft size={16} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Back
        </Link>
      </div>
    );
  }

  const solved = track.levels.filter((l) => l.status === 'solved').length;
  const skipped = track.levels.filter((l) => l.status === 'skipped').length;
  const pct = track.levels.length ? Math.round((solved / track.levels.length) * 100) : 0;

  return (
    <div className="container">
      <section style={{ padding: '30px 0 8px' }}>
        <div className="challenge-title-bar">
          <TrackIcon language={track.language === 'js' ? 'js' : 'py'} size={34} />
          <div>
            <h1 style={{ margin: 0 }}>{track.title}</h1>
            <p className="muted small" style={{ margin: 0 }}>
              {track.description}
            </p>
          </div>
          <div className="flex" style={{ marginLeft: 'auto' }}>
            <span className="chip chip-green">{solved} solved</span>
            {skipped > 0 && <span className="chip chip-amber">{skipped} skipped</span>}
            <span className="chip">{pct}%</span>
          </div>
        </div>
        <div className="track-progress-bar mt">
          <div className="fill" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        {track.levels.length === 0 ? (
          <div className="empty">
            {progress ? (
              <>
                <p>No levels here yet.</p>
                <Link to="/learn" className="btn btn-sm">
                  <ArrowLeft size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Back
                  to tracks
                </Link>
              </>
            ) : (
              <>
                <p>
                  Track maps need an account to load. The first level is free without one!
                </p>
                <div className="flex" style={{ justifyContent: 'center' }}>
                  <Link to={`/level/${key === 'javascript' ? 'js' : 'py'}-first-echo`} className="btn btn-primary">
                    Play level 1 free
                  </Link>
                  <Link to="/auth?mode=signup" className="btn">
                    Sign up
                  </Link>
                </div>
              </>
            )}
          </div>
        ) : (
          <LevelMap levels={track.levels} trackKey={track.key} />
        )}
      </section>
    </div>
  );
}
