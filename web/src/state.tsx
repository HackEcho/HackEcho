import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, User } from './api';

interface GuestData {
  saves: Record<string, string>;
  solved: string[];
}

const GUEST_KEY = 'he_guest';

export function loadGuest(): GuestData {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return { saves: {}, solved: [] };
    const parsed = JSON.parse(raw);
    return { saves: parsed?.saves ?? {}, solved: parsed?.solved ?? [] };
  } catch {
    return { saves: {}, solved: [] };
  }
}

function saveGuest(data: GuestData) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function guestSave(slug: string, code: string) {
  const g = loadGuest();
  g.saves[slug] = code;
  saveGuest(g);
}

export function guestSolved(slug: string) {
  const g = loadGuest();
  if (!g.solved.includes(slug)) g.solved.push(slug);
  saveGuest(g);
}

export function guestGetCode(slug: string): string | undefined {
  return loadGuest().saves[slug];
}

export function clearGuest() {
  localStorage.removeItem(GUEST_KEY);
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (u: User | null) => void;
  config: { googleClientId: string | null; ownerEmail: string | null };
  syncGuest: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<{ googleClientId: string | null; ownerEmail: string | null }>({
    googleClientId: null,
    ownerEmail: null,
  });

  const refresh = useCallback(async () => {
    try {
      const res = await api.get<{ user: User }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    api.get<{ googleClientId: string | null; ownerEmail: string | null }>('/api/config').then(setConfig).catch(() => {});
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const syncGuest = useCallback(async () => {
    const g = loadGuest();
    const hasData = Object.keys(g.saves).length > 0 || g.solved.length > 0;
    if (!hasData) return;
    try {
      await api.post('/api/auth/sync-guest', {
        saves: Object.entries(g.saves).map(([slug, code]) => ({ slug, code })),
        solved: g.solved,
      });
      clearGuest();
      await refresh();
    } catch {
      // if it fails, keep guest data for later
    }
  }, [refresh]);

  return <Ctx.Provider value={{ user, loading, refresh, setUser, config, syncGuest }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth outside provider');
  return ctx;
}

interface Toast {
  id: number;
  kind: 'info' | 'success' | 'error';
  text: string;
}

const ToastCtx = createContext<{ push: (kind: Toast['kind'], text: string) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast outside provider');
  return ctx;
}
