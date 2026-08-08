export type RunFormat = 'console' | 'function' | 'visual';

export interface LevelTest {
  name: string;
  input?: unknown;
  expected?: unknown;
  forbidden?: string[];
}

export interface LevelApi {
  id: number;
  slug: string;
  track: string;
  order: number;
  title: string;
  theme: string;
  format: RunFormat;
  language: 'js' | 'py';
  instructions: string;
  starterCode: string;
  functionName: string | null;
  visibleTests: LevelTest[];
  hiddenTests: LevelTest[];
  expectedOutput: string[];
  hints: string[];
  xp: number;
  reward: { title?: string; icon?: string; badge?: string };
  state: { status: string; hints_used: number; xp_earned: number; solved_at: string | null } | null;
}

export interface TestResult {
  name: string;
  pass: boolean;
  actual: unknown;
  expected: unknown;
  error?: string;
  hidden?: boolean;
}

export interface RunOutcome {
  ok: boolean;
  output: string[];
  results: TestResult[];
  error?: { message: string; trace?: string };
  timeout?: boolean;
  actions?: { type: string; arg?: unknown }[];
  hiddenFailed?: { name: string } | null;
}
