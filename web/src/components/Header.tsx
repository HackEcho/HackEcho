import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Flame, Zap } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../state';
import { Avatar } from './Avatar';

interface Notif {
  id: number;
  kind: string;
  payload: any;
  actorName: string | null;
  read: boolean;
  createdAt: string;
}

export function Header() {
  const { user, loading, setUser, refresh } = useAuth();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setNotifs([]);
      return;
    }
    let stopped = false;
    const load = async () => {
      try {
        const res = await api.get<{ notifications: Notif[] }>('/api/notifications');
        if (!stopped) setNotifs(res.notifications);
      } catch {
        // ignore
      }
    };
    load();
    const t = setInterval(load, 30000);
    return () => {
      stopped = true;
      clearInterval(t);
    };
  }, [user]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const openNotifs = async () => {
    setShowNotifs((s) => !s);
    if (!showNotifs && unread > 0) {
      try {
        await api.post('/api/notifications/read');
        setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));
      } catch {
        // ignore
      }
    }
  };

  const signOut = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore
    }
    setUser(null);
    setShowMenu(false);
    navigate('/');
    refresh();
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">
            <Zap size={18} color="#fff" fill="currentColor" aria-hidden="true" />
          </span>
          <span>HackEcho</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/learn" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Learn
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Leaderboard
          </NavLink>
          <NavLink to="/donate" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Donate
          </NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/rooms" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Rooms
              </NavLink>
              <NavLink to="/friends" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Friends
              </NavLink>
              <NavLink to="/messages" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Messages
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="header-spacer" />

        {loading ? null : !user ? (
          <div className="flex gap8">
            <Link to="/auth?mode=login" className="btn btn-sm btn-ghost">
              Sign in
            </Link>
            <Link to="/auth?mode=signup" className="btn btn-sm btn-primary">
              Sign up
            </Link>
          </div>
        ) : (
          <div className="header-user">
            <div className="relative" ref={notifRef}>
              <button className="btn btn-sm btn-ghost" onClick={openNotifs} aria-label="Notifications">
                <Bell size={16} aria-hidden="true" />
                {unread > 0 && <span className="notif-dot" />}
              </button>
              {showNotifs && (
                <div className="notif-drop">
                  {notifs.length === 0 && <div className="empty">No notifications yet.</div>}
                  {notifs.map((n) => (
                    <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                      {renderNotif(n)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative" ref={menuRef}>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowMenu((s) => !s)} aria-label="Account">
                <Avatar emoji={user.avatar} bg={user.avatarBg} size="sm" />
              </button>
              {showMenu && (
                <div className="notif-drop">
                  <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 800 }}>{user.username}</div>
                    <div className="tiny dim">
                      Level {user.level} · {user.xp} XP ·{' '}
                      <span className="inline-flex" style={{ verticalAlign: 'text-bottom' }}>
                        <Flame size={13} color="var(--amber)" aria-hidden="true" />
                      </span>{' '}
                      {user.streak}
                    </div>
                  </div>
                  <Link to={`/profile/${user.username}`} className="notif-item" onClick={() => setShowMenu(false)}>
                    My profile
                  </Link>
                  <Link to="/settings" className="notif-item" onClick={() => setShowMenu(false)}>
                    Settings
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="notif-item" onClick={() => setShowMenu(false)}>
                      Admin panel
                    </Link>
                  )}
                  <div className="notif-item" onClick={signOut}>
                    Sign out
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function renderNotif(n: Notif) {
  const actor = n.actorName ?? 'System';
  switch (n.kind) {
    case 'badge':
      return <>New badge: <strong>{n.payload?.badgeKey}</strong></>;
    case 'friend_request':
      return <>{actor} sent you a friend request.</>;
    case 'friend_accepted':
      return <>{actor} accepted your friend request.</>;
    case 'message_request':
      return <>{actor} sent you a message request.</>;
    case 'warning':
      return <>Moderation: {n.payload?.note}</>;
    case 'suspended':
      return <>Your account was suspended: {n.payload?.reason || 'violating the rules'}</>;
    case 'unsuspended':
      return <>Your account was unsuspended.</>;
    default:
      return <>New notification.</>;
  }
}
