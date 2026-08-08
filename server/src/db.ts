import { MongoClient, ReturnDocument } from 'mongodb';

const URI = process.env.MONGODB_URI;
if (!URI) {
  throw new Error(
    'MONGODB_URI is required. Set it in server/.env, e.g. MONGODB_URI=mongodb://localhost:27017/hackecho',
  );
}

export const client = new MongoClient(URI, { serverSelectionTimeoutMS: 5000 });

// Structural typing so numeric _id filters pass through the driver's
// Document/ObjectId typing and query results map cleanly under strict mode.
export interface AnyDoc extends Record<string, any> {}
interface AnyCursor {
  toArray(): Promise<AnyDoc[]>;
  next(): Promise<AnyDoc | null>;
  sort(spec: any): AnyCursor;
  limit(n: number): AnyCursor;
  skip(n: number): AnyCursor;
  project(spec: any): AnyCursor;
}
interface AnyAggCursor {
  toArray(): Promise<AnyDoc[]>;
  next(): Promise<AnyDoc | null>;
  sort(spec: any): AnyAggCursor;
}
interface AnyCollection {
  find(filter?: any, options?: any): AnyCursor;
  aggregate(pipeline: any[], options?: any): AnyAggCursor;
  findOne(filter?: any, options?: any): Promise<AnyDoc | null>;
  insertOne(doc: any): Promise<{ insertedId: any }>;
  insertMany(docs: any[]): Promise<any>;
  updateOne(filter: any, update: any, options?: any): Promise<any>;
  updateMany(filter: any, update: any, options?: any): Promise<any>;
  findOneAndUpdate(filter: any, update: any, options?: any): Promise<any>;
  deleteOne(filter: any): Promise<any>;
  deleteMany(filter: any): Promise<any>;
  countDocuments(filter?: any): Promise<number>;
  createIndex(keys: any, options?: any): Promise<any>;
  listIndexes(): { toArray(): Promise<any[]> };
}
interface AnyDb {
  collection(name: string): AnyCollection;
}

export let db: AnyDb;

// Case-insensitive collation (strength 2) so usernames differing only by
// letter case are treated as the same value for uniqueness and lookups.
export const CI = { locale: 'en', strength: 2 };

export async function connect(): Promise<void> {
  await client.connect();
  db = client.db();
  await ensureIndexes();
}

export async function disconnect(): Promise<void> {
  await client.close();
}

interface IndexSpec {
  keys: Record<string, 1 | -1>;
  opts: Record<string, any>;
}

const INDEX_SPECS: { collection: string; specs: IndexSpec[] }[] = [
  {
    collection: 'users',
    specs: [
      { keys: { username: 1 }, opts: { unique: true, collation: CI } },
      { keys: { email: 1 }, opts: { unique: true, sparse: true } },
      {
        keys: { google_id: 1 },
        opts: { unique: true, partialFilterExpression: { google_id: { $type: 'string' } } },
      },
      { keys: { total_xp_earned: -1 }, opts: {} },
    ],
  },
  { collection: 'tracks', specs: [{ keys: { key: 1 }, opts: { unique: true } }] },
  {
    collection: 'levels',
    specs: [
      { keys: { slug: 1 }, opts: { unique: true } },
      { keys: { track_id: 1, order_index: 1 }, opts: {} },
    ],
  },
  {
    collection: 'user_levels',
    specs: [{ keys: { user_id: 1, level_id: 1 }, opts: { unique: true } }],
  },
  {
    collection: 'code_saves',
    specs: [{ keys: { user_id: 1, level_id: 1 }, opts: { unique: true } }],
  },
  { collection: 'badges', specs: [{ keys: { key: 1 }, opts: { unique: true } }] },
  {
    collection: 'user_badges',
    specs: [{ keys: { user_id: 1, badge_id: 1 }, opts: { unique: true } }],
  },
  {
    collection: 'xp_events',
    specs: [{ keys: { user_id: 1, created_at: -1 }, opts: {} }],
  },
  {
    collection: 'friends',
    specs: [{ keys: { user_id: 1, friend_id: 1 }, opts: { unique: true } }],
  },
  {
    collection: 'friend_requests',
    specs: [{ keys: { sender_id: 1, receiver_id: 1 }, opts: { unique: true } }],
  },
  {
    collection: 'blocks',
    specs: [{ keys: { blocker_id: 1, blocked_id: 1 }, opts: { unique: true } }],
  },
  { collection: 'rooms', specs: [{ keys: { key: 1 }, opts: { unique: true } }] },
  {
    collection: 'messages',
    specs: [
      { keys: { room_id: 1, created_at: -1 }, opts: {} },
      { keys: { receiver_id: 1, sender_id: 1 }, opts: {} },
    ],
  },
  {
    collection: 'notifications',
    specs: [{ keys: { user_id: 1, read: 1, created_at: -1 }, opts: {} }],
  },
  {
    collection: 'reports',
    specs: [{ keys: { status: 1, created_at: -1 }, opts: {} }],
  },
];

async function ensureIndexes(): Promise<void> {
  for (const { collection, specs } of INDEX_SPECS) {
    const col = db.collection(collection);
    let existing: string[] = [];
    try {
      existing = (await col.listIndexes().toArray()).map((i) => i.name);
    } catch {
      existing = [];
    }
    for (const { keys, opts } of specs) {
      const name =
        Object.entries(keys)
          .map(([field, dir]) => `${field}_${dir}`)
          .join('_') + (opts.collation ? '_ci' : '');
      if (existing.includes(name)) continue;
      await col.createIndex(keys, { ...opts, name });
    }
  }
}

export async function nextId(collection: string): Promise<number> {
  const res = await db
    .collection('counters')
    .findOneAndUpdate({ _id: collection }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: ReturnDocument.AFTER });
  return Number((res as any).seq ?? 1);
}

export function row<T = any>(doc: any): T {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { ...rest, id: _id } as T;
}

export const j = <T>(v: T): T => v;

export function p<T = any>(v: any, fallback: T): T {
  if (v === null || v === undefined) return fallback;
  if (typeof v === 'string') {
    try {
      return JSON.parse(v) as T;
    } catch {
      return fallback;
    }
  }
  return v as T;
}

export function now(): string {
  return new Date().toISOString();
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function weekStartKey(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export async function tx<T>(fn: () => Promise<T>): Promise<T> {
  // MongoDB standalone (non-replica-set) has no multi-document transactions.
  // These code paths are short sequential operations, so run them in order.
  return fn();
}
