import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api';
import { useAuth, useToast } from '../state';
import { GoogleButton } from '../components/GoogleButton';

export function AuthPage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'login' ? 'login' : 'signup';
  const { setUser, refresh, syncGuest } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const switchMode = (m: string) => {
    setParams({ mode: m });
    setError('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res =
        mode === 'signup'
          ? await api.post<{ user: any }>('/api/auth/signup', { username, email, password })
          : await api.post<{ user: any }>('/api/auth/login', { email, password });
      setUser(res.user);
      await syncGuest();
      push('success', mode === 'signup' ? 'Welcome to HackEcho!' : 'Welcome back!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 430, paddingTop: 50 }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', fontSize: 24 }}>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="center muted small" style={{ marginBottom: 20 }}>
          {mode === 'signup'
            ? 'Save your progress, sync across devices, and earn badges.'
            : 'Pick up right where you left off.'}
        </p>

        <div className="tabs" style={{ justifyContent: 'center' }}>
          <button className={`tab ${mode === 'signup' ? 'active' : ''}`} onClick={() => switchMode('signup')}>
            Sign up
          </button>
          <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => switchMode('login')}>
            Sign in
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="echo_hacker42"
                minLength={3}
                maxLength={20}
                required
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
              minLength={6}
              required
            />
          </div>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="confirm">Confirm password</label>
              <input
                id="confirm"
                className="input"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
          )}
          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? '…' : mode === 'signup' ? 'Sign up' : 'Sign in'}
          </button>
        </form>

        <div className="flex" style={{ margin: '16px 0', alignItems: 'center' }}>
          <div className="grow" style={{ height: 1, background: 'var(--border)' }} />
          <span className="tiny dim" style={{ padding: '0 10px' }}>
            or
          </span>
          <div className="grow" style={{ height: 1, background: 'var(--border)' }} />
        </div>

        <div className="center">
          <GoogleButton />
        </div>

        <p className="tiny dim center" style={{ marginTop: 18 }}>
          By continuing you agree to keep it friendly. HackEcho is for 13+ learners.
        </p>
        <p className="tiny center">
          <Link to="/learn">
            <ArrowLeft size={14} className="inline" style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" /> Back to
            learning
          </Link>
        </p>
      </div>
    </div>
  );
}
