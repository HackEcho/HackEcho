import { db, row } from '../db.js';

export interface UserRow {
  id: number;
  username: string;
  email: string | null;
  avatar: string;
  avatar_bg: string;
  role: string;
  xp: number;
  total_xp_earned: number;
  streak: number;
  best_streak: number;
  last_activity: string | null;
  leaderboard_visible: number;
  email_opt_in: number;
  suspended: number;
  suspended_until: string | null;
  suspension_reason: string | null;
  bio: string;
  created_at: string;
}

export async function getUser(id: number): Promise<UserRow | undefined> {
  return row<UserRow | undefined>(await db.collection('users').findOne({ _id: id }));
}

export function isSuspended(u: UserRow): boolean {
  if (!u.suspended) return false;
  if (u.suspended_until) {
    const until = new Date(u.suspended_until);
    if (until <= new Date()) return false;
  }
  return true;
}

export function assertActive(u: UserRow) {
  if (isSuspended(u)) {
    const err = new Error('Your account is suspended.') as Error & { status: number };
    err.status = 403;
    throw err;
  }
}

export function levelFromXp(xp: number): { level: number; into: number; next: number } {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const currentBase = 50 * (level - 1) * (level - 1);
  const nextBase = 50 * level * level;
  return { level, into: xp - currentBase, next: nextBase - currentBase };
}

export function publicProfile(u: UserRow) {
  return {
    id: u.id,
    username: u.username,
    avatar: u.avatar,
    avatarBg: u.avatar_bg,
    role: u.role,
    xp: u.xp,
    level: levelFromXp(u.xp).level,
    streak: u.streak,
    bestStreak: u.best_streak,
    bio: u.bio,
    createdAt: u.created_at,
  };
}
