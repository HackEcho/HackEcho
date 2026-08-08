import { useNavigate } from 'react-router-dom';
import { Check, Film, Gamepad2, Monitor, Puzzle, type LucideIcon } from 'lucide-react';
import type { TrackLevel } from '../api';
import { useToast } from '../state';

const FORMAT_ICON: Record<string, LucideIcon> = {
  console: Monitor,
  function: Puzzle,
  visual: Film,
};

export function LevelMap({ levels, trackKey }: { levels: TrackLevel[]; trackKey: string }) {
  const navigate = useNavigate();
  const { push } = useToast();

  return (
    <div className="map-grid">
      {levels.map((l) => {
        const cls = ['map-node', l.status].join(' ');
        const lockText =
          l.status === 'solved'
            ? `${l.xpEarned} XP`
            : l.status === 'skipped'
              ? 'Skipped'
              : l.unlocked
                ? `${l.xp} XP`
                : 'Locked';
        const FormatIcon = FORMAT_ICON[l.format] ?? Gamepad2;
        return (
          <div
            key={l.id}
            className={cls}
            onClick={() => {
              if (l.unlocked) navigate(`/level/${l.slug}`);
              else push('error', 'Solve the previous level to unlock this one.');
            }}
          >
            <div className="n-num">
              {l.status === 'solved' && (
                <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                  <Check size={13} color="var(--green)" aria-hidden="true" />
                </span>
              )}{' '}
              Level {l.order}
            </div>
            <span className="n-type">
              <FormatIcon size={15} aria-hidden="true" />
            </span>
            <div className="n-title">{l.title}</div>
            <div className="n-meta">{lockText}</div>
          </div>
        );
      })}
    </div>
  );
}
