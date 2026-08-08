import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';
import { TrackIcon } from '../components/TrackIcon';

const ROOMS: { key: string; title: string; type: 'global' | 'js' | 'py'; desc: string }[] = [
  { key: 'global', title: 'Global', type: 'global', desc: 'Talk to every hacker on the grid. Chill and helpful.' },
  { key: 'javascript', title: 'JavaScript', type: 'js', desc: 'Braces, promises, and bracket talk.' },
  { key: 'python', title: 'Python', type: 'py', desc: 'Spaces over tabs, mostly. Bring your PEP 8.' },
];

export function Rooms() {
  return (
    <div className="container-narrow">
      <section style={{ padding: '30px 0 8px' }}>
        <h1 style={{ fontSize: 24 }}>Public rooms</h1>
        <p className="muted small">Hang out with fellow learners. Keep it friendly. Spam and slurs are filtered, and you can report messages.</p>
      </section>
      <section className="row-list">
        {ROOMS.map((r) => (
          <Link key={r.key} to={`/rooms/${r.key}`} className="user-row card-link">
            {r.type === 'global' ? (
              <Globe size={26} color="var(--cyan)" aria-hidden="true" />
            ) : (
              <TrackIcon language={r.type} size={28} />
            )}
            <div className="grow">
              <strong>{r.title}</strong>
              <div className="tiny dim">{r.desc}</div>
            </div>
            <span className="btn btn-sm btn-ghost">
              Open <ArrowRight size={14} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
