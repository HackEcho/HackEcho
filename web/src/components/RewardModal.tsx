import { useEffect } from 'react';
import { ArrowRight, ArrowUp, Flame, Repeat } from 'lucide-react';
import { Modal } from './Modal';
import { RewardIcon } from './RewardIcon';

interface RewardData {
  title?: string;
  icon?: string;
  badge?: string;
}

const CONFETTI_COLORS = ['#0052ff', '#4d7cff', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];

export function RewardModal({
  reward,
  xpEarned,
  newBadge,
  streak,
  alreadySolved,
  levelUp,
  onClose,
  onNext,
  hasNext,
}: {
  reward: RewardData;
  xpEarned: number;
  newBadge: { title: string; description: string; icon: string } | null;
  streak: number;
  alreadySolved: boolean;
  levelUp: boolean;
  onClose: () => void;
  onNext: () => void;
  hasNext: boolean;
}) {
  useEffect(() => {
    const hosts = CONFETTI_COLORS.map((color) => {
      const el = document.createElement('div');
      el.className = 'confetti';
      el.style.background = color;
      el.style.width = `${8 + Math.random() * 8}px`;
      el.style.height = `${8 + Math.random() * 8}px`;
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${2 + Math.random() * 1.4}s`;
      document.body.appendChild(el);
      return el;
    });
    return () => hosts.forEach((h) => h.remove());
  }, []);

  return (
    <Modal onClose={onClose}>
      <div className="reward-hero">
        <span className="r-icon">
          <RewardIcon icon={reward.icon} size={34} style={{ color: '#fff' }} />
        </span>
        <h2>
          {alreadySolved ? (
            <>
              Again! <Repeat size={22} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
            </>
          ) : (
            'SOLVED!'
          )}
        </h2>
        <p>
          {reward.title ?? 'Challenge complete'}. {alreadySolved ? 'Nice, still clean.' : 'I wrote that, and it worked.'}
        </p>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 18 }}>
        <div className="stat highlight">
          <div className="s-value">
            {alreadySolved ? 0 : `+${xpEarned}`}
          </div>
          <div className="s-label">XP {alreadySolved ? '(already earned)' : 'earned'}</div>
        </div>
        <div className="stat">
          <div className="s-value">
            <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
              <Flame size={18} color="var(--amber)" aria-hidden="true" />
            </span>{' '}
            {streak}
          </div>
          <div className="s-label">day streak</div>
        </div>
      </div>

      {levelUp && !alreadySolved && (
        <div className="alert alert-amber" style={{ marginBottom: 16 }}>
          <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
            <ArrowUp size={16} color="var(--amber)" aria-hidden="true" />
          </span>{' '}
          You leveled up!
        </div>
      )}

      {newBadge && (
        <div className="card" style={{ marginBottom: 18, textAlign: 'center', borderColor: 'rgba(0,82,255,0.45)' }}>
          <div className="badge-card earned" style={{ border: 'none', boxShadow: 'none', background: 'none', padding: 0 }}>
            <div className="b-icon" style={{ fontSize: 30 }}>
              <RewardIcon icon={newBadge.icon} size={30} style={{ color: 'var(--cyan)' }} />
            </div>
          </div>
          <div style={{ fontWeight: 800 }}>Badge unlocked: {newBadge.title}</div>
          <div className="tiny dim">{newBadge.description}</div>
        </div>
      )}

      <div className="flex">
        <button className="btn grow" onClick={onClose}>
          Stay here
        </button>
        {hasNext && (
          <button className="btn btn-primary grow" onClick={onNext}>
            Next level{' '}
            <ArrowRight size={16} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />
          </button>
        )}
      </div>
    </Modal>
  );
}
