import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Globe, Medal, Users } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../state';
import { Avatar } from '../components/Avatar';

interface RankRow {
  rank: number;
  id: number;
  username: string;
  avatar: string;
  avatarBg: string;
  role: string;
  points: number;
  isMe: boolean;
}

export function Leaderboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<'lifetime' | 'weekly'>('lifetime');
  const [scope, setScope] = useState<'global' | 'friends'>('global');
  const [rows, setRows] = useState<RankRow[]>([]);
  const [me, setMe] = useState<{ rank: number | null; points: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ leaderboard: RankRow[]; me: { rank: number | null; points: number } }>(
        `/api/leaderboard?period=${period}&scope=${scope}&limit=100`,
      )
      .then((res) => {
        setRows(res.leaderboard);
        setMe(res.me);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [period, scope]);

  return (
    <div className="container-narrow">
      <section style={{ padding: '30px 0 8px' }}>
        <h1 style={{ fontSize: 24 }}>Leaderboard</h1>
        <p className="muted small">Rankings for all time and for the current week. You control your visibility in Settings.</p>
      </section>

      <div className="leaderboard-tabs">
        <button className={`tab ${period === 'lifetime' ? 'active' : ''}`} onClick={() => setPeriod('lifetime')}>
          <Medal size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> All-time XP
        </button>
        <button className={`tab ${period === 'weekly' ? 'active' : ''}`} onClick={() => setPeriod('weekly')}>
          <Clock size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> This week
        </button>
        <span style={{ width: 8 }} />
        <button className={`tab ${scope === 'global' ? 'active' : ''}`} onClick={() => setScope('global')}>
          <Globe size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Global
        </button>
        <button className={`tab ${scope === 'friends' ? 'active' : ''}`} onClick={() => setScope('friends')}>
          <Users size={15} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Friends
        </button>
      </div>

      {me && !rows.some((r) => r.isMe) && (
        <div className="rank-row me mb">
          <div className="rank-num">#{me.rank ?? '-'}</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar emoji={user?.avatar ?? 'bot'} bg={user?.avatarBg ?? 'violet'} size="sm" />
          </div>
          <div className="rank-name">You</div>
          <div className="rank-pts">{me.points} XP</div>
        </div>
      )}

      {loading ? (
        <div className="loading-screen" style={{ minHeight: 200 }}>
          <div className="spinner" />
        </div>
      ) : rows.length === 0 ? (
        <div className="empty">
          {scope === 'friends' ? 'No friends on the board yet. Add some in the Friends tab.' : 'No one on the board yet.'}
        </div>
      ) : (
        rows.map((r) => (
          <div key={r.id} className={`rank-row ${r.isMe ? 'me' : ''}`}>
            <div className={`rank-num ${r.rank <= 3 ? 'rank-top3' : ''}`}>
              {r.rank === 1 ? (
                <Medal size={20} color="#eab308" aria-hidden="true" />
              ) : r.rank === 2 ? (
                <Medal size={20} color="#94a3b8" aria-hidden="true" />
              ) : r.rank === 3 ? (
                <Medal size={20} color="#d97706" aria-hidden="true" />
              ) : (
                `#${r.rank}`
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Link to={`/profile/${r.username}`}>
                <Avatar emoji={r.avatar} bg={r.avatarBg} size="sm" />
              </Link>
            </div>
            <Link to={`/profile/${r.username}`} className="rank-name" style={{ color: 'var(--text)' }}>
              {r.username}
              {r.role === 'admin' && <span className="tiny dim"> · admin</span>}
              {r.isMe && <span className="tiny dim"> · you</span>}
            </Link>
            <div className="rank-pts">{r.points.toLocaleString()} XP</div>
          </div>
        ))
      )}

      {scope === 'friends' && !user && (
        <div className="alert alert-info">Sign in to see your friends' ranking.</div>
      )}
    </div>
  );
}
