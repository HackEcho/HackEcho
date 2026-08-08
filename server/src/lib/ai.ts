import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GOOGLE_AI_API_KEY;
const modelName = process.env.GOOGLE_AI_MODEL || 'gemini-2.0-flash';

let genAI: GoogleGenerativeAI | null = null;
if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch {
    genAI = null;
  }
}

export function aiEnabled(): boolean {
  return !!genAI;
}

export interface LevelContext {
  trackKey: string;
  title: string;
  language: string;
  format: string;
  order: number;
  prompt: string;
  existingLevels: {
    slug: string;
    title: string;
    theme: string;
    format: string;
    language: string;
    order: number;
    instructions: string;
  }[];
}

export interface GeneratedLevel {
  slug: string;
  title: string;
  theme: string;
  format: 'console' | 'function' | 'visual';
  instructions: string;
  starterCode: string;
  solution: string;
  functionName: string | null;
  visibleTests: any[];
  hiddenTests: any[];
  hints: string[];
  xp: number;
  reward: Record<string, unknown>;
  allowedCapabilities: any[];
}

const SCHEMA_DESC = `Return ONLY valid JSON (no markdown fences, no commentary) shaped exactly like:
{
  "slug": "lowercase-dashed-unique-id",
  "title": "Catchy title",
  "theme": "Short thematic subtitle",
  "format": "console|function|visual",
  "instructions": "Markdown instructions with \`code\` and **bold**",
  "starterCode": "starter code for the learner",
  "solution": "a correct reference solution",
  "functionName": null or "theFunctionName",
  "visibleTests": [],
  "hiddenTests": [],
  "hints": ["hint 1", "hint 2", "hint 3"],
  "xp": 25,
  "reward": {},
  "allowedCapabilities": []
}`;

function extractJson(text: string): any | null {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  const start = t.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(t.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function validateLevel(raw: any): GeneratedLevel | null {
  if (!raw || typeof raw !== 'object') return null;
  const format = ['console', 'function', 'visual'].includes(raw.format) ? raw.format : 'console';
  const xp = Number.isFinite(Number(raw.xp)) ? Math.min(500, Math.max(1, Math.round(Number(raw.xp)))) : 25;
  const arr = (v: any) => (Array.isArray(v) ? v : []);
  return {
    slug: String(raw.slug ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 60),
    title: String(raw.title ?? '').trim().slice(0, 80),
    theme: String(raw.theme ?? '').trim().slice(0, 120),
    format,
    instructions: String(raw.instructions ?? '').trim().slice(0, 8000),
    starterCode: String(raw.starterCode ?? '').slice(0, 20000),
    solution: String(raw.solution ?? '').slice(0, 20000),
    functionName: typeof raw.functionName === 'string' && raw.functionName ? raw.functionName : null,
    visibleTests: arr(raw.visibleTests),
    hiddenTests: arr(raw.hiddenTests),
    hints: arr(raw.hints).map((h: any) => String(h).slice(0, 300)),
    xp,
    reward: raw.reward && typeof raw.reward === 'object' && !Array.isArray(raw.reward) ? raw.reward : {},
    allowedCapabilities: arr(raw.allowedCapabilities),
  };
}

export async function generateLevel(ctx: LevelContext): Promise<GeneratedLevel | null> {
  if (!genAI) return null;
  const existingSummary = ctx.existingLevels.length
    ? 'Existing levels already in this track (match their tone, difficulty curve, and test format):\n' +
      ctx.existingLevels
        .map(
          (l) =>
            `- order ${l.order} | slug: ${l.slug} | title: ${l.title} | theme: ${l.theme} | format: ${l.format} | instructions: ${l.instructions.slice(0, 220)}`,
        )
        .join('\n')
    : 'This is the first level in the track.';

  const prompt = `You are a game designer building coding challenges for HackEcho, a learning platform where players write real code.

Track: "${ctx.title}" (language: ${ctx.language}).
Generate the level at order ${ctx.order}. Use format "${ctx.format}".

${existingSummary}

The admin's brief for the next level:
${ctx.prompt}

${SCHEMA_DESC}`;

  const model = genAI.getGenerativeModel({ model: modelName });
  const res = await model.generateContent(prompt);
  const text = res.response.text();
  return validateLevel(extractJson(text));
}
