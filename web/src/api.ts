export interface ApiError extends Error {
  status?: number;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error('Network error. Is the server running?'), { status: 0 });
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error((data as any)?.error ?? `Request failed (${res.status})`), { status: res.status });
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
};

export interface User {
  id: number;
  username: string;
  avatar: string;
  avatarBg: string;
  role: string;
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  bio: string;
  email?: string | null;
  emailOptIn?: number;
}

export interface TrackLevel {
  id: number;
  slug: string;
  order: number;
  title: string;
  theme: string;
  format: string;
  language: string;
  xp: number;
  status: string;
  unlocked: boolean;
  hintsUsed: number;
  xpEarned: number;
  solvedAt: string | null;
}

export interface Track {
  key: string;
  title: string;
  language: string;
  description: string;
  levels: TrackLevel[];
}

export interface Progress {
  user: User;
  tracks: Track[];
  badges: Badge[];
  stats: { solved: number; skipped: number; total: number; completedConcepts: number };
}

export interface Badge {
  key: string;
  title: string;
  description: string;
  icon: string;
}
